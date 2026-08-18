from django.apps import AppConfig


class VoiceappConfig(AppConfig):
    """Configuration for the voice processing app.

    The label ``voiceApp`` is not PEP 8 style, but it is recorded in the applied
    migration history and is the prefix of the ``voiceApp_appformsubmission``
    database table. Renaming it would break existing deployments, so the name is
    kept and the corresponding lint rule is disabled in pyproject.toml instead.
    """

    default_auto_field = "django.db.models.BigAutoField"
    name = "voiceApp"
