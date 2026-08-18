"""Tests for the service layer in isolation from HTTP."""

import json
import os
import time
import uuid

import pytest

from voiceApp import services


@pytest.mark.parametrize("hostile_id", ["../escape", "..", "", "a/b", "not-a-uuid"])
def test_session_directory_rejects_non_uuid_input(hostile_id, media_root):
    with pytest.raises(ValueError):
        services.session_directory(hostile_id)


def test_session_directory_stays_inside_media_root(media_root, session_id):
    directory = services.session_directory(session_id)

    assert directory.parent == media_root
    assert directory.name == session_id


def test_history_round_trips(media_root, session_id):
    directory = media_root / session_id
    directory.mkdir()

    services.save_history(directory, {"transcriptions": ["a"], "responses": ["b"]})

    assert services.load_history(directory) == {"transcriptions": ["a"], "responses": ["b"]}


def test_history_is_trimmed_to_the_configured_length(media_root, session_id, settings):
    settings.AUDIO_HISTORY_LENGTH = 3
    directory = media_root / session_id
    directory.mkdir()

    saved = services.save_history(
        directory,
        {"transcriptions": [str(n) for n in range(10)], "responses": [str(n) for n in range(10)]},
    )

    assert saved["transcriptions"] == ["7", "8", "9"]
    assert services.load_history(directory)["transcriptions"] == ["7", "8", "9"]


def test_corrupt_history_file_is_treated_as_empty(media_root, session_id):
    directory = media_root / session_id
    directory.mkdir()
    (directory / "history.json").write_text("{not valid json", encoding="utf-8")

    assert services.load_history(directory) == {"transcriptions": [], "responses": []}


def test_missing_history_file_is_treated_as_empty(media_root, session_id):
    directory = media_root / session_id
    directory.mkdir()

    assert services.load_history(directory) == {"transcriptions": [], "responses": []}


def test_conversation_is_returned_newest_first():
    history = {"transcriptions": ["one", "two"], "responses": ["first", "second"]}

    assert services.build_conversation(history) == [
        {"transcription": "two", "generated_text": "second"},
        {"transcription": "one", "generated_text": "first"},
    ]


def test_purge_removes_expired_sessions_only(media_root, settings):
    settings.AUDIO_RETENTION_HOURS = 24
    old = media_root / str(uuid.uuid4())
    fresh = media_root / str(uuid.uuid4())
    for directory in (old, fresh):
        directory.mkdir()
        (directory / "history.json").write_text("{}", encoding="utf-8")

    stale = time.time() - 48 * 3600
    os.utime(old, (stale, stale))

    removed = services.purge_expired_sessions()

    assert removed == 1
    assert not old.exists()
    assert fresh.exists()


def test_purge_ignores_non_session_directories(media_root, settings):
    settings.AUDIO_RETENTION_HOURS = 24
    keep = media_root / "not-a-session"
    keep.mkdir()
    stale = time.time() - 48 * 3600
    os.utime(keep, (stale, stale))

    assert services.purge_expired_sessions() == 0
    assert keep.exists()


def test_purge_is_disabled_when_retention_is_zero(media_root, settings):
    settings.AUDIO_RETENTION_HOURS = 0
    old = media_root / str(uuid.uuid4())
    old.mkdir()
    stale = time.time() - 10000 * 3600
    os.utime(old, (stale, stale))

    assert services.purge_expired_sessions() == 0
    assert old.exists()


def test_process_audio_writes_history_and_returns_relative_media_url(
    media_root, session_id, audio_upload, fake_pipeline
):
    result = services.process_audio(session_id, audio_upload())

    assert result["audio_file"] == f"/media/{session_id}/latest_output.mp3"
    stored = json.loads((media_root / session_id / "history.json").read_text(encoding="utf-8"))
    assert stored == {
        "transcriptions": ["hello world"],
        "responses": ["elaboration of: hello world"],
    }


def test_process_audio_accumulates_history_across_calls(
    media_root, session_id, audio_upload, fake_pipeline
):
    services.process_audio(session_id, audio_upload())
    result = services.process_audio(session_id, audio_upload())

    assert len(result["data_to_show"]) == 2
    assert len(fake_pipeline["transcribe"]) == 2


def test_process_audio_transcribes_the_trimmed_file_not_the_original(
    media_root, session_id, audio_upload, fake_pipeline
):
    services.process_audio(session_id, audio_upload())

    assert fake_pipeline["transcribe"][0].endswith("trimmed_input.mp3")
