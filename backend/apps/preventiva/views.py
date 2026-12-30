from drf_spectacular.utils import extend_schema
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import SAFE_METHODS, IsAuthenticated
from rest_framework.response import Response

from apps.utilizadores.permissoes import ESupervisorOuSuperior

from .models import PlanoPreventivo
from .serializers import GerarPreventivasResultadoSerializer, PlanoPreventivoSerializer
from .servicos import gerar_ordens_preventivas


class PlanoPreventivoViewSet(viewsets.ModelViewSet):
    """Gestão de planos preventivos e geração automática/manual de ordens."""

    queryset = PlanoPreventivo.objects.select_related(
        "equipamento",
        "equipamento__area",
        "procedimento",
    ).all()
    serializer_class = PlanoPreventivoSerializer
    filterset_fields = ["equipamento", "ativo"]
    search_fields = ["titulo", "equipamento__codigo", "equipamento__nome"]
    ordering_fields = ["proxima_data", "intervalo_dias", "titulo"]

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [IsAuthenticated()]
        return [IsAuthenticated(), ESupervisorOuSuperior()]

    @extend_schema(responses={200: GerarPreventivasResultadoSerializer})
    @action(
        detail=False,
        methods=["post"],
        url_path="gerar",
        permission_classes=[IsAuthenticated, ESupervisorOuSuperior],
    )
    def gerar(self, request):
        """Gera ordens preventivas para todos os planos ativos vencidos até hoje."""
        ordens = gerar_ordens_preventivas(autor=request.user)
        return Response(
            {
                "geradas": len(ordens),
                "ordens_ids": [str(ordem.id) for ordem in ordens],
            }
        )
