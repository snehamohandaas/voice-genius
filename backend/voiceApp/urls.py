from django.urls import path

from . import views

# These paths are the project's public API surface; renaming one is a breaking
# change for any deployed frontend.
urlpatterns = [
    path("submit_form/", views.ContactFormView.as_view(), name="submit_form"),
    path("audio_processing/", views.AudioProcessView.as_view(), name="audio_processing"),
]
