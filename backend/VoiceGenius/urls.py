"""Root URL configuration for the VoiceGenius project."""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("voiceApp.urls")),
]

# Generated audio is served by Django only during development. In production a
# web server or object store should serve MEDIA_URL; Django will not.
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
