"""Shared fixtures.

The audio pipeline talks to OpenAI and Google Translate over the network. Tests
replace those adapters with local fakes so the suite is deterministic, offline,
and free to run.
"""

import uuid

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient

from voiceApp import providers, services


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def media_root(tmp_path, settings):
    """Isolate every test in its own MEDIA_ROOT."""
    settings.MEDIA_ROOT = tmp_path / "media"
    settings.MEDIA_ROOT.mkdir()
    return settings.MEDIA_ROOT


@pytest.fixture
def session_id():
    return str(uuid.uuid4())


@pytest.fixture
def audio_upload():
    def _make(content=b"fake-mp3-bytes", name="recording.mp3"):
        return SimpleUploadedFile(name, content, content_type="audio/mpeg")

    return _make


@pytest.fixture
def fake_pipeline(monkeypatch):
    """Replace the external providers with in-process fakes.

    Returns a dict recording what each stage was called with, so tests can
    assert on the orchestration rather than on the third-party services.
    """
    calls = {"trim": [], "transcribe": [], "generate": [], "speak": []}

    def fake_trim(source_path, destination_path, max_seconds=None):
        calls["trim"].append((str(source_path), str(destination_path), max_seconds))
        with open(destination_path, "wb") as handle:
            handle.write(b"trimmed")
        return destination_path

    def fake_transcribe(audio_path):
        calls["transcribe"].append(str(audio_path))
        return "hello world"

    def fake_generate(prompt_text):
        calls["generate"].append(prompt_text)
        return f"elaboration of: {prompt_text}"

    def fake_speak(text, destination_path):
        calls["speak"].append((text, str(destination_path)))
        with open(destination_path, "wb") as handle:
            handle.write(b"spoken")
        return destination_path

    for module in (providers, services.providers):
        monkeypatch.setattr(module, "trim_audio", fake_trim)
        monkeypatch.setattr(module, "transcribe", fake_transcribe)
        monkeypatch.setattr(module, "generate_text", fake_generate)
        monkeypatch.setattr(module, "synthesise_speech", fake_speak)

    return calls
