"""
Django settings for the VoiceGenius project.

Every deployment-specific value is read from the environment. See ``.env.example``
at the repository root for the full list of supported variables.

Security posture: the settings below refuse to start with an insecure default
whenever ``DEBUG`` is off. Convenience fallbacks exist *only* while ``DEBUG`` is
on, so a production process can never silently run with a throwaway key or an
open host allowlist.
"""

import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / ".env")


def env_bool(name, default=False):
    """Read a boolean environment variable, accepting the usual spellings."""
    raw = os.environ.get(name)
    if raw is None or raw.strip() == "":
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def env_list(name, default=()):
    """Read a comma-separated environment variable into a list of strings."""
    raw = os.environ.get(name)
    if raw is None or raw.strip() == "":
        return list(default)
    return [item.strip() for item in raw.split(",") if item.strip()]


def env_int(name, default):
    """Read an integer environment variable, rejecting non-numeric values."""
    raw = os.environ.get(name)
    if raw is None or raw.strip() == "":
        return default
    try:
        return int(raw.strip())
    except ValueError as exc:
        raise ImproperlyConfigured(f"{name} must be an integer, got {raw!r}") from exc


def env_required(name, insecure_dev_default=None):
    """Return a required setting.

    When ``DEBUG`` is on and a development fallback is supplied, the fallback is
    used so a fresh clone runs with no configuration. When ``DEBUG`` is off the
    variable is mandatory and its absence is a hard startup failure -- never a
    silent fallback to a shared, publicly known value.
    """
    value = os.environ.get(name)
    if value:
        return value
    if DEBUG and insecure_dev_default is not None:
        return insecure_dev_default
    raise ImproperlyConfigured(
        f"{name} is not set. It is required when DEBUG is off. "
        f"See .env.example for the full list of required settings."
    )


# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = env_bool("DEBUG", default=False)

# SECURITY WARNING: keep the secret key used in production secret!
SECRET_KEY = env_required(
    "DJANGO_SECRET_KEY",
    insecure_dev_default="django-insecure-development-only-do-not-use-in-production",
)

# Hosts this instance will answer for. A wildcard is never the default; with
# DEBUG off an explicit list must be provided.
if DEBUG:
    ALLOWED_HOSTS = env_list("ALLOWED_HOSTS", default=["localhost", "127.0.0.1", "[::1]"])
else:
    ALLOWED_HOSTS = env_list("ALLOWED_HOSTS")
    if not ALLOWED_HOSTS:
        raise ImproperlyConfigured(
            "ALLOWED_HOSTS must list the hostnames this deployment serves when DEBUG is off."
        )
    if "*" in ALLOWED_HOSTS:
        raise ImproperlyConfigured(
            "ALLOWED_HOSTS must not contain '*' when DEBUG is off; list real hostnames."
        )

# --- Third-party credentials -------------------------------------------------

# OpenAI powers both transcription (Whisper) and text generation. There is no
# meaningful development fallback, so the audio service reports a clear
# configuration error at call time when this is empty.
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY", "")
OPENAI_TRANSCRIPTION_MODEL = os.environ.get("OPENAI_TRANSCRIPTION_MODEL", "whisper-1")
OPENAI_TEXT_MODEL = os.environ.get("OPENAI_TEXT_MODEL", "gpt-3.5-turbo-0125")
OPENAI_TIMEOUT_SECONDS = env_int("OPENAI_TIMEOUT_SECONDS", 60)

# reCAPTCHA protects the contact form. Required whenever DEBUG is off; with
# DEBUG on an empty key disables verification so the form is usable locally.
RECAPTCHA_VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify"
if DEBUG:
    RECAPTCHA_SECRET_KEY = os.environ.get("RECAPTCHA_SECRET_KEY", "")
else:
    RECAPTCHA_SECRET_KEY = env_required("RECAPTCHA_SECRET_KEY")

# --- CORS --------------------------------------------------------------------

# Explicit allowlist only. CORS_ALLOW_ALL_ORIGINS is deliberately never enabled:
# the API accepts credentialed cross-origin requests, so a wildcard there would
# let any site on the internet post to this backend on a visitor behalf.
CORS_ALLOWED_ORIGINS = env_list(
    "CORS_ALLOWED_ORIGINS",
    default=["http://localhost:5173", "http://127.0.0.1:5173"] if DEBUG else (),
)
CORS_ALLOW_CREDENTIALS = True

CSRF_TRUSTED_ORIGINS = env_list("CSRF_TRUSTED_ORIGINS", default=CORS_ALLOWED_ORIGINS)

# --- Application definition --------------------------------------------------

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "corsheaders",
    "rest_framework",
    "voiceApp",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "VoiceGenius.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "VoiceGenius.wsgi.application"

# --- Database ----------------------------------------------------------------

# SQLite by default so a fresh clone runs with no database server. Set DB_ENGINE
# (and the matching DB_* variables) to point at PostgreSQL/MySQL in production.
DB_ENGINE = os.environ.get("DB_ENGINE", "django.db.backends.sqlite3")

if DB_ENGINE == "django.db.backends.sqlite3":
    DATABASES = {
        "default": {
            "ENGINE": DB_ENGINE,
            "NAME": os.environ.get("DB_NAME", str(BASE_DIR / "db.sqlite3")),
        }
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": DB_ENGINE,
            "NAME": env_required("DB_NAME"),
            "USER": env_required("DB_USER"),
            "PASSWORD": env_required("DB_PASSWORD"),
            "HOST": os.environ.get("DB_HOST", "localhost"),
            "PORT": os.environ.get("DB_PORT", ""),
        }
    }

# --- Password validation -----------------------------------------------------

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

# --- Internationalization ----------------------------------------------------

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

# --- Static and media files --------------------------------------------------

STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage"},
}

MEDIA_URL = "/media/"
MEDIA_ROOT = Path(os.environ.get("MEDIA_ROOT", BASE_DIR / "media"))

# --- Audio pipeline limits and retention -------------------------------------

# Uploads are trimmed to this many seconds before being sent for transcription.
AUDIO_MAX_DURATION_SECONDS = env_int("AUDIO_MAX_DURATION_SECONDS", 60)

# Reject oversized uploads before they are written to disk.
AUDIO_MAX_UPLOAD_BYTES = env_int("AUDIO_MAX_UPLOAD_BYTES", 10 * 1024 * 1024)

# How many transcription/response pairs are kept per session.
AUDIO_HISTORY_LENGTH = env_int("AUDIO_HISTORY_LENGTH", 10)

# Personal data retention: session folders (recording + transcript history) older
# than this are deleted on the next request. Set to 0 to disable the sweep.
AUDIO_RETENTION_HOURS = env_int("AUDIO_RETENTION_HOURS", 24)

# When false the uploaded and generated audio files are deleted as soon as the
# response has been produced, leaving only the rolling text history.
AUDIO_PERSIST_RECORDINGS = env_bool("AUDIO_PERSIST_RECORDINGS", default=True)

# --- Security headers --------------------------------------------------------

# Enabled whenever DEBUG is off. Terminating TLS in front of the app is assumed;
# set SECURE_SSL_REDIRECT=false if a proxy already handles the redirect.
if not DEBUG:
    SECURE_SSL_REDIRECT = env_bool("SECURE_SSL_REDIRECT", default=True)
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_HSTS_SECONDS = env_int("SECURE_HSTS_SECONDS", 31536000)
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True
    SECURE_CONTENT_TYPE_NOSNIFF = True
    X_FRAME_OPTIONS = "DENY"

# --- Logging -----------------------------------------------------------------

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "standard": {"format": "%(asctime)s %(levelname)s %(name)s %(message)s"},
    },
    "handlers": {
        "console": {"class": "logging.StreamHandler", "formatter": "standard"},
    },
    "root": {"handlers": ["console"], "level": os.environ.get("LOG_LEVEL", "INFO")},
}

# --- Django REST Framework ---------------------------------------------------

REST_FRAMEWORK = {
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_THROTTLE_CLASSES": ["rest_framework.throttling.AnonRateThrottle"],
    "DEFAULT_THROTTLE_RATES": {"anon": os.environ.get("API_ANON_THROTTLE_RATE", "30/minute")},
}

if DEBUG:
    REST_FRAMEWORK["DEFAULT_RENDERER_CLASSES"].append(
        "rest_framework.renderers.BrowsableAPIRenderer"
    )

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
