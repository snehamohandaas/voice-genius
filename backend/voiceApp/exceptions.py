"""Domain exceptions for the audio pipeline.

Each exception carries the HTTP status the API should report. This lets the
service layer fail precisely instead of returning a plausible-looking string
that the caller cannot distinguish from a real transcription.
"""

from rest_framework import status


class AudioPipelineError(Exception):
    """Base class for failures in the voice processing pipeline."""

    status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
    default_detail = "Audio processing failed."

    def __init__(self, detail=None):
        self.detail = detail or self.default_detail
        super().__init__(self.detail)


class ConfigurationError(AudioPipelineError):
    """A required credential or external tool is missing."""

    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    default_detail = "The service is not configured correctly."


class AudioDecodeError(AudioPipelineError):
    """The uploaded file could not be decoded as audio."""

    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "The uploaded file could not be read as audio."


class TranscriptionError(AudioPipelineError):
    """Speech-to-text failed upstream."""

    status_code = status.HTTP_502_BAD_GATEWAY
    default_detail = "Transcription failed."


class TextGenerationError(AudioPipelineError):
    """Text generation failed upstream."""

    status_code = status.HTTP_502_BAD_GATEWAY
    default_detail = "Text generation failed."


class SpeechSynthesisError(AudioPipelineError):
    """Text-to-speech failed."""

    status_code = status.HTTP_502_BAD_GATEWAY
    default_detail = "Speech synthesis failed."
