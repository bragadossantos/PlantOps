from drf_spectacular.utils import extend_schema
from rest_framework import serializers, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView


class SaudeRespostaSerializer(serializers.Serializer):
    estado = serializers.CharField()
    servico = serializers.CharField()


class SaudeView(APIView):
    """Endpoint público para verificação de estado da API."""

    permission_classes = [AllowAny]

    @extend_schema(responses={200: SaudeRespostaSerializer})
    def get(self, request):
        return Response(
            {"estado": "ok", "servico": "plantops-api"},
            status=status.HTTP_200_OK,
        )
