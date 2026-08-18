"""HTTP transport for the public API.

Views validate through serializers, delegate to :mod:`voiceApp.services`, and
translate domain exceptions into status codes. No business logic lives here.
"""

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from . import services
from .exceptions import AudioPipelineError
from .serializers import AppFormSubmissionSerializer, AudioUploadSerializer


class ContactFormView(APIView):
    """Accepts a contact form submission."""

    def post(self, request):
        serializer = AppFormSubmissionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"message": "Form submitted successfully"}, status=status.HTTP_201_CREATED)


class AudioProcessView(APIView):
    """Transcribes an uploaded recording, elaborates on it, and speaks the result."""

    def post(self, request):
        serializer = AudioUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            result = services.process_audio(
                serializer.validated_data["user_id"],
                serializer.validated_data["file"],
            )
        except AudioPipelineError as exc:
            return Response({"error": exc.detail}, status=exc.status_code)

        if result["audio_file"]:
            result["audio_file"] = request.build_absolute_uri(result["audio_file"])
        return Response(result, status=status.HTTP_200_OK)
