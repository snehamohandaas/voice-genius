"""Business logic for the voice pipeline.

The view layer is responsible only for HTTP concerns; everything below decides
what actually happens to an upload: where it is stored, how long it is kept, and
in what order the transcription, generation and synthesis steps run.
"""

import json
import logging
import shutil
import time
import uuid
from pathlib import Path

from django.conf import settings

from . import providers
from .exceptions import AudioPipelineError

logger = logging.getLogger(__name__)

INPUT_FILENAME = "latest_input.mp3"
TRIMMED_FILENAME = "trimmed_input.mp3"
OUTPUT_FILENAME = "latest_output.mp3"
HISTORY_FILENAME = "history.json"


def empty_history():
    """Return a fresh, empty transcript history."""
    return {"transcriptions": [], "responses": []}


def session_directory(session_id):
    """Return the storage directory for a session.

    ``session_id`` arrives from the client, so it is re-parsed as a UUID and the
    canonical string form is used to build the path. Joining the raw value
    would let a caller send ``../..`` and read or write outside MEDIA_ROOT.
    """
    canonical = str(uuid.UUID(str(session_id)))
    return Path(settings.MEDIA_ROOT) / canonical


def load_history(directory):
    """Read a session transcript history, treating a corrupt file as empty."""
    history_file = directory / HISTORY_FILENAME
    if not history_file.exists():
        return empty_history()
    try:
        with open(history_file, encoding="utf-8") as handle:
            stored = json.load(handle)
    except (json.JSONDecodeError, OSError):
        logger.warning("Discarding unreadable history file at %s", history_file)
        return empty_history()

    return {
        "transcriptions": list(stored.get("transcriptions", [])),
        "responses": list(stored.get("responses", [])),
    }


def save_history(directory, history):
    """Persist a session transcript history, trimmed to the configured length."""
    limit = settings.AUDIO_HISTORY_LENGTH
    trimmed = {
        "transcriptions": history["transcriptions"][-limit:],
        "responses": history["responses"][-limit:],
    }
    with open(directory / HISTORY_FILENAME, "w", encoding="utf-8") as handle:
        json.dump(trimmed, handle, indent=2)
    return trimmed


def purge_expired_sessions():
    """Delete session folders older than the configured retention window.

    Returns the number of folders removed. Retention of zero disables the sweep.
    """
    retention_hours = settings.AUDIO_RETENTION_HOURS
    if retention_hours <= 0:
        return 0

    root = Path(settings.MEDIA_ROOT)
    if not root.exists():
        return 0

    cutoff = time.time() - retention_hours * 3600
    removed = 0
    for entry in root.iterdir():
        if not entry.is_dir():
            continue
        try:
            uuid.UUID(entry.name)
        except ValueError:
            # Not a session folder; leave anything else on disk untouched.
            continue
        try:
            if entry.stat().st_mtime < cutoff:
                shutil.rmtree(entry)
                removed += 1
        except OSError:
            logger.warning("Could not remove expired session folder %s", entry, exc_info=True)
    return removed


def store_upload(directory, uploaded_file):
    """Write an uploaded file into the session directory and return its path."""
    directory.mkdir(parents=True, exist_ok=True)
    destination = directory / INPUT_FILENAME
    with open(destination, "wb+") as handle:
        for chunk in uploaded_file.chunks():
            handle.write(chunk)
    return destination


def build_conversation(history):
    """Pair transcriptions with responses, newest first, for the client."""
    return [
        {"transcription": transcription, "generated_text": response}
        # strict=False: a history written by an older version may be uneven,
        # in which case the unpaired tail is simply not shown.
        for transcription, response in zip(
            history["transcriptions"], history["responses"], strict=False
        )
    ][::-1]


def process_audio(session_id, uploaded_file):
    """Run the full pipeline for one upload and return the API payload.

    Raises an :class:`~voiceApp.exceptions.AudioPipelineError` subclass when any
    stage fails, so the caller can report a real error status instead of
    presenting a failure message as if it were the user's own words.
    """
    purge_expired_sessions()

    directory = session_directory(session_id)
    input_path = store_upload(directory, uploaded_file)
    trimmed_path = directory / TRIMMED_FILENAME
    output_path = directory / OUTPUT_FILENAME

    try:
        providers.trim_audio(input_path, trimmed_path)
        transcription = providers.transcribe(trimmed_path)
        generated_text = providers.generate_text(transcription)
        providers.synthesise_speech(generated_text, output_path)
    except AudioPipelineError:
        # Leave nothing half-written behind for a request that failed.
        _discard(trimmed_path)
        if not settings.AUDIO_PERSIST_RECORDINGS:
            _discard(input_path, output_path)
        raise

    _discard(trimmed_path)

    history = load_history(directory)
    history["transcriptions"].append(transcription)
    history["responses"].append(generated_text)
    history = save_history(directory, history)

    if not settings.AUDIO_PERSIST_RECORDINGS:
        _discard(input_path, output_path)
        audio_path = None
    else:
        audio_path = f"{settings.MEDIA_URL}{directory.name}/{OUTPUT_FILENAME}"

    return {"audio_file": audio_path, "data_to_show": build_conversation(history)}


def _discard(*paths):
    """Best-effort removal of intermediate files."""
    for path in paths:
        try:
            Path(path).unlink(missing_ok=True)
        except OSError:
            logger.warning("Could not remove temporary file %s", path, exc_info=True)
