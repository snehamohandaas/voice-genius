# Voice Genius — backend

Django REST Framework API for the Voice Genius application.

Setup, configuration reference, and the full API documentation live in the
[root README](../README.md). This file covers only what is specific to working
inside `backend/`.

## Layout

| Path | Responsibility |
|---|---|
| `VoiceGenius/settings.py` | Configuration. Reads everything from the environment and refuses to start with an insecure default when `DEBUG=false`. |
| `VoiceGenius/urls.py` | Root URLs. Mounts the app under `/api/`; serves `/media/` only in debug. |
| `voiceApp/views.py` | HTTP transport only — validate, delegate, map exceptions to statuses. |
| `voiceApp/serializers.py` | Request validation, including reCAPTCHA verification. |
| `voiceApp/services.py` | Business logic: session storage, retention, pipeline orchestration. |
| `voiceApp/providers.py` | Adapters for OpenAI, gTTS and ffmpeg. |
| `voiceApp/exceptions.py` | Domain errors, each carrying the HTTP status to report. |
| `voiceApp/models.py` | `AppFormSubmission` — contact form storage. |
| `tests/` | pytest suite. Runs offline; the audio providers are faked. |

## Commands

```bash
pip install -r requirements-dev.txt

ruff check .                    # lint
ruff format --check .           # formatting
pytest                          # tests
python manage.py check --deploy # deployment checks (run with DEBUG=false)

python manage.py migrate
python manage.py runserver

python manage.py purge_sessions        # delete expired recordings/transcripts
python manage.py purge_sessions --all  # delete all of them
```

## Notes for contributors

- **`voiceApp` is intentionally not snake_case.** The name is recorded in the
  applied migration history and is the prefix of the `voiceApp_appformsubmission`
  table. Renaming it would break existing deployments, so ruff's `N999` is
  disabled — see `voiceApp/apps.py`.
- **ffmpeg and ffprobe must be on `PATH`** for the audio pipeline. They are not
  needed to run the tests.
- **Do not catch `Exception` broadly and return a plausible default.** Raise an
  `AudioPipelineError` subclass so the caller reports a real error status.

See [CONTRIBUTING.md](../CONTRIBUTING.md) for the full conventions.
