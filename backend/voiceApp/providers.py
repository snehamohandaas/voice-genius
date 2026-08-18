"""Thin adapters over the external services the pipeline depends on.

Each function translates a provider-specific failure into a domain exception
from :mod:`voiceApp.exceptions`. Nothing here decides policy -- that lives in
:mod:`voiceApp.services`.

Configuration is read from ``django.conf.settings`` on every call rather than
captured at import time, so a changed setting (or a test override) takes effect
without reimporting the module.
"""

import logging

import requests
from django.conf import settings
from gtts import gTTS
from gtts.tts import gTTSError
from openai import OpenAI, OpenAIError
from pydub import AudioSegment
from pydub.exceptions import CouldntDecodeError
from pydub.utils import which

from .exceptions import (
    AudioDecodeError,
    ConfigurationError,
    SpeechSynthesisError,
    TextGenerationError,
    TranscriptionError,
)

logger = logging.getLogger(__name__)

TEXT_GENERATION_PROMPT = (
    "Your role is to generate text based on the input text provided to you. "
    "Generate no more than 150 words. The following is the text: {text}"
)


def configure_ffmpeg():
    """Point pydub at the ffmpeg binaries found on PATH.

    Called at the start of any decode so a PATH change between requests is
    picked up, and so an absent ffmpeg is reported as a configuration error
    rather than an obscure decode failure deep inside pydub.
    """
    ffmpeg = which("ffmpeg")
    ffprobe = which("ffprobe")
    if not ffmpeg or not ffprobe:
        raise ConfigurationError(
            "ffmpeg and ffprobe must be installed and on PATH to process audio."
        )
    AudioSegment.converter = ffmpeg
    AudioSegment.ffmpeg = ffmpeg
    AudioSegment.ffprobe = ffprobe


def get_openai_client():
    """Return an OpenAI client, failing loudly when no API key is configured."""
    api_key = settings.OPENAI_API_KEY
    if not api_key:
        raise ConfigurationError("OPENAI_API_KEY is not set; audio processing is unavailable.")
    return OpenAI(api_key=api_key, timeout=settings.OPENAI_TIMEOUT_SECONDS)


def trim_audio(source_path, destination_path, max_seconds=None):
    """Decode ``source_path`` and write at most ``max_seconds`` to ``destination_path``."""
    configure_ffmpeg()
    limit = settings.AUDIO_MAX_DURATION_SECONDS if max_seconds is None else max_seconds
    try:
        segment = AudioSegment.from_file(source_path)
    except CouldntDecodeError as exc:
        raise AudioDecodeError() from exc
    except FileNotFoundError as exc:
        raise ConfigurationError("ffmpeg could not be executed to decode the upload.") from exc

    try:
        segment[: limit * 1000].export(destination_path, format="mp3")
    except OSError as exc:
        raise AudioDecodeError("The trimmed audio could not be written.") from exc
    return destination_path


def transcribe(audio_path):
    """Transcribe an audio file to text using the configured speech-to-text model."""
    client = get_openai_client()
    try:
        with open(audio_path, "rb") as handle:
            return client.audio.transcriptions.create(
                model=settings.OPENAI_TRANSCRIPTION_MODEL,
                file=handle,
                response_format="text",
                language="en",
            )
    except OpenAIError as exc:
        logger.exception("Transcription request failed")
        raise TranscriptionError() from exc
    except OSError as exc:
        raise AudioDecodeError("The trimmed audio could not be read back.") from exc


def generate_text(prompt_text):
    """Elaborate on the transcribed text using the configured chat model."""
    client = get_openai_client()
    try:
        completion = client.chat.completions.create(
            model=settings.OPENAI_TEXT_MODEL,
            messages=[{"role": "user", "content": TEXT_GENERATION_PROMPT.format(text=prompt_text)}],
        )
    except OpenAIError as exc:
        logger.exception("Text generation request failed")
        raise TextGenerationError() from exc

    content = completion.choices[0].message.content
    if not content:
        raise TextGenerationError("The text generation model returned an empty response.")
    return content


def synthesise_speech(text, destination_path):
    """Render ``text`` to an mp3 at ``destination_path`` and return that path."""
    try:
        gTTS(text=text, lang="en").save(str(destination_path))
    except (gTTSError, requests.RequestException, OSError, ValueError) as exc:
        logger.exception("Speech synthesis failed")
        raise SpeechSynthesisError() from exc
    return destination_path
