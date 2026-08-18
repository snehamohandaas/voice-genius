"""Tests for the fail-loud configuration guarantees in settings.py.

These reload the settings module under controlled environments to prove that a
production process cannot start with a development fallback key or an open host
allowlist.
"""

import importlib
import sys

import pytest
from django.core.exceptions import ImproperlyConfigured


@pytest.fixture(autouse=True)
def restore_settings_module():
    """Put the real settings module back after a test reimports it."""
    original = sys.modules.get("VoiceGenius.settings")
    yield
    if original is not None:
        sys.modules["VoiceGenius.settings"] = original
    else:
        sys.modules.pop("VoiceGenius.settings", None)


def load_settings(monkeypatch, env):
    """Import VoiceGenius.settings fresh under the given environment."""
    for key in (
        "DEBUG",
        "DJANGO_SECRET_KEY",
        "ALLOWED_HOSTS",
        "RECAPTCHA_SECRET_KEY",
        "OPENAI_API_KEY",
        "DB_ENGINE",
        "CORS_ALLOWED_ORIGINS",
    ):
        monkeypatch.delenv(key, raising=False)
    for key, value in env.items():
        monkeypatch.setenv(key, value)

    # load_dotenv must not reintroduce a developer's local .env values.
    monkeypatch.setattr("dotenv.load_dotenv", lambda *args, **kwargs: False)
    sys.modules.pop("VoiceGenius.settings", None)
    return importlib.import_module("VoiceGenius.settings")


PRODUCTION_ENV = {
    "DEBUG": "false",
    "DJANGO_SECRET_KEY": "a-real-production-key",
    "ALLOWED_HOSTS": "voicegenius.example.com",
    "RECAPTCHA_SECRET_KEY": "a-real-recaptcha-key",
}


def test_missing_secret_key_fails_loudly_in_production(monkeypatch):
    env = dict(PRODUCTION_ENV)
    del env["DJANGO_SECRET_KEY"]

    with pytest.raises(ImproperlyConfigured, match="DJANGO_SECRET_KEY"):
        load_settings(monkeypatch, env)


def test_missing_recaptcha_key_fails_loudly_in_production(monkeypatch):
    env = dict(PRODUCTION_ENV)
    del env["RECAPTCHA_SECRET_KEY"]

    with pytest.raises(ImproperlyConfigured, match="RECAPTCHA_SECRET_KEY"):
        load_settings(monkeypatch, env)


def test_missing_allowed_hosts_fails_loudly_in_production(monkeypatch):
    env = dict(PRODUCTION_ENV)
    del env["ALLOWED_HOSTS"]

    with pytest.raises(ImproperlyConfigured, match="ALLOWED_HOSTS"):
        load_settings(monkeypatch, env)


def test_wildcard_allowed_hosts_is_refused_in_production(monkeypatch):
    with pytest.raises(ImproperlyConfigured, match=r"\*"):
        load_settings(monkeypatch, dict(PRODUCTION_ENV, ALLOWED_HOSTS="*"))


def test_development_fallback_key_is_used_only_with_debug_on(monkeypatch):
    settings = load_settings(monkeypatch, {"DEBUG": "true"})

    assert settings.DEBUG is True
    assert "development-only" in settings.SECRET_KEY
    assert settings.ALLOWED_HOSTS == ["localhost", "127.0.0.1", "[::1]"]


def test_production_settings_enable_security_headers(monkeypatch):
    settings = load_settings(monkeypatch, PRODUCTION_ENV)

    assert settings.DEBUG is False
    assert settings.SECRET_KEY == "a-real-production-key"
    assert settings.SESSION_COOKIE_SECURE is True
    assert settings.CSRF_COOKIE_SECURE is True
    assert settings.SECURE_HSTS_SECONDS > 0
    assert settings.X_FRAME_OPTIONS == "DENY"


def test_cors_is_never_wide_open(monkeypatch):
    settings = load_settings(monkeypatch, PRODUCTION_ENV)

    assert getattr(settings, "CORS_ALLOW_ALL_ORIGINS", False) is False
    assert settings.CORS_ALLOWED_ORIGINS == []


def test_cors_allowlist_is_read_from_the_environment(monkeypatch):
    settings = load_settings(
        monkeypatch,
        dict(PRODUCTION_ENV, CORS_ALLOWED_ORIGINS="https://a.example.com,https://b.example.com"),
    )

    assert settings.CORS_ALLOWED_ORIGINS == ["https://a.example.com", "https://b.example.com"]


def test_database_defaults_to_sqlite_with_no_configuration(monkeypatch):
    settings = load_settings(monkeypatch, {"DEBUG": "true"})

    assert settings.DATABASES["default"]["ENGINE"] == "django.db.backends.sqlite3"


def test_server_database_requires_full_credentials(monkeypatch):
    env = dict(PRODUCTION_ENV, DB_ENGINE="django.db.backends.mysql")

    with pytest.raises(ImproperlyConfigured, match="DB_NAME"):
        load_settings(monkeypatch, env)
