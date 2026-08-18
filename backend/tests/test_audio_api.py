"""Tests for the audio processing endpoint."""

import uuid

import pytest
from django.urls import reverse

from voiceApp import services
from voiceApp.exceptions import ConfigurationError, TranscriptionError


def test_audio_url_resolves_under_api_prefix():
    assert reverse("audio_processing") == "/api/audio_processing/"


@pytest.mark.django_db
def test_successful_request_returns_transcript_and_audio_url(
    api_client, media_root, session_id, audio_upload, fake_pipeline
):
    response = api_client.post(
        reverse("audio_processing"),
        {"file": audio_upload(), "user_id": session_id},
        format="multipart",
    )

    assert response.status_code == 200
    body = response.json()
    assert body["data_to_show"] == [
        {"transcription": "hello world", "generated_text": "elaboration of: hello world"}
    ]
    # The URL must point at the file that was actually written.
    assert body["audio_file"].endswith(f"/media/{session_id}/latest_output.mp3")
    assert (media_root / session_id / "latest_output.mp3").exists()


@pytest.mark.django_db
def test_missing_user_id_is_rejected(api_client, media_root, audio_upload, fake_pipeline):
    response = api_client.post(
        reverse("audio_processing"), {"file": audio_upload()}, format="multipart"
    )

    assert response.status_code == 400
    assert "user_id" in response.json()


@pytest.mark.django_db
@pytest.mark.parametrize("hostile_id", ["../../etc", "..", "not-a-uuid", "a/b"])
def test_path_traversal_in_user_id_is_rejected(
    api_client, media_root, audio_upload, fake_pipeline, hostile_id
):
    response = api_client.post(
        reverse("audio_processing"),
        {"file": audio_upload(), "user_id": hostile_id},
        format="multipart",
    )

    assert response.status_code == 400
    assert "user_id" in response.json()
    assert list(media_root.iterdir()) == []


@pytest.mark.django_db
def test_empty_upload_is_rejected(api_client, media_root, session_id, fake_pipeline, audio_upload):
    response = api_client.post(
        reverse("audio_processing"),
        {"file": audio_upload(content=b""), "user_id": session_id},
        format="multipart",
    )

    assert response.status_code == 400
    assert "file" in response.json()


@pytest.mark.django_db
def test_oversized_upload_is_rejected(
    api_client, media_root, settings, session_id, audio_upload, fake_pipeline
):
    settings.AUDIO_MAX_UPLOAD_BYTES = 10

    response = api_client.post(
        reverse("audio_processing"),
        {"file": audio_upload(content=b"x" * 100), "user_id": session_id},
        format="multipart",
    )

    assert response.status_code == 400
    assert "file" in response.json()


@pytest.mark.django_db
def test_transcription_failure_returns_error_status_not_a_fake_transcript(
    api_client, media_root, session_id, audio_upload, fake_pipeline, monkeypatch
):
    """A failed transcription must never be presented as if it were speech."""

    def failing_transcribe(audio_path):
        raise TranscriptionError()

    monkeypatch.setattr(services.providers, "transcribe", failing_transcribe)

    response = api_client.post(
        reverse("audio_processing"),
        {"file": audio_upload(), "user_id": session_id},
        format="multipart",
    )

    assert response.status_code == 502
    body = response.json()
    assert body == {"error": "Transcription failed."}
    assert "data_to_show" not in body
    # Nothing was recorded into the session history.
    assert not (media_root / session_id / "history.json").exists()


@pytest.mark.django_db
def test_missing_api_key_reports_service_unavailable(
    api_client, media_root, session_id, audio_upload, fake_pipeline, monkeypatch
):
    def unconfigured(*args, **kwargs):
        raise ConfigurationError("OPENAI_API_KEY is not set; audio processing is unavailable.")

    monkeypatch.setattr(services.providers, "transcribe", unconfigured)

    response = api_client.post(
        reverse("audio_processing"),
        {"file": audio_upload(), "user_id": session_id},
        format="multipart",
    )

    assert response.status_code == 503


@pytest.mark.django_db
def test_recordings_are_not_persisted_when_disabled(
    api_client, media_root, settings, session_id, audio_upload, fake_pipeline
):
    settings.AUDIO_PERSIST_RECORDINGS = False

    response = api_client.post(
        reverse("audio_processing"),
        {"file": audio_upload(), "user_id": session_id},
        format="multipart",
    )

    assert response.status_code == 200
    assert response.json()["audio_file"] is None
    assert not (media_root / session_id / "latest_input.mp3").exists()
    assert not (media_root / session_id / "latest_output.mp3").exists()
    # The rolling text history is still kept.
    assert (media_root / session_id / "history.json").exists()


@pytest.mark.django_db
def test_intermediate_trimmed_file_is_cleaned_up(
    api_client, media_root, session_id, audio_upload, fake_pipeline
):
    api_client.post(
        reverse("audio_processing"),
        {"file": audio_upload(), "user_id": session_id},
        format="multipart",
    )

    assert not (media_root / session_id / "trimmed_input.mp3").exists()


@pytest.mark.django_db
def test_sessions_are_isolated_from_each_other(api_client, media_root, audio_upload, fake_pipeline):
    first, second = str(uuid.uuid4()), str(uuid.uuid4())

    for session in (first, second):
        api_client.post(
            reverse("audio_processing"),
            {"file": audio_upload(), "user_id": session},
            format="multipart",
        )

    assert (media_root / first / "history.json").exists()
    assert (media_root / second / "history.json").exists()
    assert len(services.load_history(media_root / first)["transcriptions"]) == 1
