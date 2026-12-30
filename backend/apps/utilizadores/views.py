from drf_spectacular.utils import extend_schema
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import PerfilUtilizador, Utilizador
from .permissoes import EAdministrador, ESupervisorOuSuperior
from .serializers import (
    CriarUtilizadorSerializer,
    ObterTokenSerializer,
    UtilizadorSerializer,
)


class ObterTokenView(TokenObtainPairView):
    """Autenticação por email e palavra-passe com tokens JWT."""

    serializer_class = ObterTokenSerializer


class PerfilAtualView(APIView):
    """Devolve os dados do utilizador autenticado."""

    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: UtilizadorSerializer})
    def get(self, request):
        serializer = UtilizadorSerializer(request.user)
        return Response(serializer.data)


class UtilizadorViewSet(viewsets.ModelViewSet):
    """Gestão administrativa de utilizadores e perfis."""

    queryset = Utilizador.objects.all()
    permission_classes = [IsAuthenticated, EAdministrador]
    filterset_fields = ["perfil", "is_active"]
    search_fields = ["nome", "email"]
    ordering_fields = ["nome", "email", "criado_em"]

    def get_serializer_class(self):
        if self.action in {"create", "update", "partial_update"}:
            return CriarUtilizadorSerializer
        return UtilizadorSerializer

    @extend_schema(responses={200: UtilizadorSerializer(many=True)})
    @action(
        detail=False,
        methods=["get"],
        url_path="tecnicos",
        permission_classes=[IsAuthenticated, ESupervisorOuSuperior],
    )
    def tecnicos(self, request):
        """Lista técnicos ativos para atribuição de ordens de serviço."""
        qs = Utilizador.objects.filter(perfil=PerfilUtilizador.TECNICO, is_active=True)
        return Response(UtilizadorSerializer(qs, many=True).data)
