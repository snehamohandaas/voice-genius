"""Request validation for the public API.

All input shape and format checking lives here; the views assume validated data
and the service layer assumes well-formed arguments.
"""

import requests
from django.conf import settings
from rest_framework import serializers

from .models import AppFormSubmission


class AppFormSubmissionSerializer(serializers.ModelSerializer):
    """Validates a contact form submission, including its reCAPTCHA token."""

    project = serializers.ListField(
        child=serializers.CharField(max_length=100),
        min_length=1,
        write_only=True,
        error_messages={"min_length": "At least one project must be selected."},
    )
    recaptcha_token = serializers.CharField(write_only=True, allow_blank=True)

    class Meta:
        model = AppFormSubmission
        fields = [
            "first_name",
            "last_name",
            "company",
            "email",
            "project",
            "message",
            "recaptcha_token",
        ]

    def validate_recaptcha_token(self, value):
        # With DEBUG on and no key configured, verification is skipped so the
        # form works on a fresh clone. settings.py makes the key mandatory
        # whenever DEBUG is off, so this branch cannot be reached in production.
        if not settings.RECAPTCHA_SECRET_KEY:
            return value

        if not value:
            raise serializers.ValidationError("reCAPTCHA verification is required.")

        try:
            response = requests.post(
                settings.RECAPTCHA_VERIFY_URL,
                data={"secret": settings.RECAPTCHA_SECRET_KEY, "response": value},
                timeout=10,
            )
            response.raise_for_status()
            result = response.json()
        except (requests.RequestException, ValueError) as exc:
            raise serializers.ValidationError(
                "reCAPTCHA verification could not be completed. Please try again."
            ) from exc

        if not result.get("success", False):
            raise serializers.ValidationError("reCAPTCHA verification failed.")
        return value

    def create(self, validated_data):
        validated_data.pop("recaptcha_token", None)
        validated_data["project"] = ", ".join(validated_data.pop("project", []))
        return super().create(validated_data)


class AudioUploadSerializer(serializers.Serializer):
    """Validates an audio upload and the session it belongs to."""

    file = serializers.FileField()
    # Parsed as a UUID so a client cannot steer the storage path with the value
    # it supplies; the service layer re-derives the folder from this field.
    user_id = serializers.UUIDField()

    def validate_file(self, value):
        if value.size == 0:
            raise serializers.ValidationError("The uploaded audio file is empty.")
        if value.size > settings.AUDIO_MAX_UPLOAD_BYTES:
            limit_mb = settings.AUDIO_MAX_UPLOAD_BYTES / (1024 * 1024)
            raise serializers.ValidationError(
                f"The uploaded audio file exceeds the {limit_mb:.0f} MB limit."
            )
        return value
