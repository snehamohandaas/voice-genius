"""Settings used by the test suite.

Environment defaults are applied before the project settings are imported, so
the suite runs on a fresh clone with no .env file present. ``load_dotenv`` does
not override variables that are already set, so a developer's own .env cannot
change the outcome of a test run.
"""

import os
import tempfile

os.environ.setdefault("DEBUG", "true")
os.environ.setdefault("DJANGO_SECRET_KEY", "test-only-key-not-used-in-any-deployment")
os.environ.setdefault("OPENAI_API_KEY", "test-openai-key")
os.environ.setdefault("RECAPTCHA_SECRET_KEY", "")

from VoiceGenius.settings import *  # noqa: E402,F403

DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}

MEDIA_ROOT = os.path.join(tempfile.gettempdir(), "voicegenius-test-media")

# Rate limiting is exercised in production, not in unit tests.
REST_FRAMEWORK = dict(REST_FRAMEWORK, DEFAULT_THROTTLE_CLASSES=[])  # noqa: F405

STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
}

# WhiteNoise serves collected static files, which are not built for a test run.
MIDDLEWARE = [m for m in MIDDLEWARE if "whitenoise" not in m]  # noqa: F405
