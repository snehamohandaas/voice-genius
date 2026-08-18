"""Tests for the contact form endpoint."""

import pytest
from django.urls import reverse

from voiceApp.models import AppFormSubmission

VALID_PAYLOAD = {
    "first_name": "Ada",
    "last_name": "Lovelace",
    "company": "Analytical Engines",
    "email": "ada@example.com",
    "project": ["Voice Genius"],
    "message": "Please get in touch.",
    "recaptcha_token": "",
}


def test_submit_form_url_resolves_under_api_prefix():
    assert reverse("submit_form") == "/api/submit_form/"


@pytest.mark.django_db
def test_valid_submission_is_stored(api_client):
    response = api_client.post(reverse("submit_form"), VALID_PAYLOAD, format="json")

    assert response.status_code == 201
    assert response.json() == {"message": "Form submitted successfully"}

    submission = AppFormSubmission.objects.get()
    assert submission.email == "ada@example.com"
    assert submission.project == "Voice Genius"


@pytest.mark.django_db
def test_multiple_projects_are_joined(api_client):
    payload = dict(VALID_PAYLOAD, project=["Voice Genius", "Resume Parser"])

    response = api_client.post(reverse("submit_form"), payload, format="json")

    assert response.status_code == 201
    assert AppFormSubmission.objects.get().project == "Voice Genius, Resume Parser"


@pytest.mark.django_db
def test_empty_project_list_is_rejected(api_client):
    payload = dict(VALID_PAYLOAD, project=[])

    response = api_client.post(reverse("submit_form"), payload, format="json")

    assert response.status_code == 400
    assert "project" in response.json()
    assert AppFormSubmission.objects.count() == 0


@pytest.mark.django_db
def test_invalid_email_is_rejected(api_client):
    payload = dict(VALID_PAYLOAD, email="not-an-email")

    response = api_client.post(reverse("submit_form"), payload, format="json")

    assert response.status_code == 400
    assert "email" in response.json()


@pytest.mark.django_db
def test_recaptcha_token_required_when_key_is_configured(api_client, settings, monkeypatch):
    settings.RECAPTCHA_SECRET_KEY = "a-configured-key"

    response = api_client.post(reverse("submit_form"), VALID_PAYLOAD, format="json")

    assert response.status_code == 400
    assert "recaptcha_token" in response.json()


@pytest.mark.django_db
def test_recaptcha_network_failure_is_reported_not_swallowed(api_client, settings, monkeypatch):
    import requests

    from voiceApp import serializers

    settings.RECAPTCHA_SECRET_KEY = "a-configured-key"

    def explode(*args, **kwargs):
        raise requests.ConnectionError("no network")

    monkeypatch.setattr(serializers.requests, "post", explode)
    payload = dict(VALID_PAYLOAD, recaptcha_token="a-token")

    response = api_client.post(reverse("submit_form"), payload, format="json")

    assert response.status_code == 400
    assert AppFormSubmission.objects.count() == 0


@pytest.mark.django_db
def test_str_includes_both_names():
    submission = AppFormSubmission.objects.create(
        first_name="Ada",
        last_name="Lovelace",
        company="Analytical Engines",
        email="ada@example.com",
        project="Voice Genius",
        message="Hello",
    )

    assert str(submission) == "Ada Lovelace - Analytical Engines"
