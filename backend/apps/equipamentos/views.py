from drf_spectacular.utils import extend_schema
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import SAFE_METHODS, IsAuthenticated
from rest_framework.response import Response

from apps.utilizadores.permissoes import EAdministrador

from .models import Area, Equipamento, Site
from .serializers import (
    AreaSerializer,
    EquipamentoSerializer,
    HistoricoEquipamentoSerializer,
    SiteSerializer,
)


class LeituraTodosEscritaAdminMixin:
    """Permite leitura a qualquer utilizador autenticado e escrita apenas ao admin."""

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [IsAuthenticated()]
        return [IsAuthenticated(), EAdministrador()]


class SiteViewSet(LeituraTodosEscritaAdminMixin, viewsets.ModelViewSet):
    """Gestão de sites (unidades industriais)."""

    queryset = Site.objects.all()
    serializer_class = SiteSerializer
    search_fields = ["nome", "localizacao"]
    ordering_fields = ["nome", "criado_em"]


class AreaViewSet(LeituraTodosEscritaAdminMixin, viewsets.ModelViewSet):
    """Gestão de áreas operacionais dentro de um site."""

    queryset = Area.objects.select_related("site").all()
    serializer_class = AreaSerializer
    filterset_fields = ["site"]
    search_fields = ["nome", "descricao", "site__nome"]
    ordering_fields = ["nome", "site__nome", "criado_em"]


class EquipamentoViewSet(LeituraTodosEscritaAdminMixin, viewsets.ModelViewSet):
    """Catálogo de equipamentos com filtros e consulta de histórico."""

    queryset = Equipamento.objects.select_related("area", "area__site").all()
    serializer_class = EquipamentoSerializer
    filterset_fields = ["area", "area__site", "tipo", "estado", "criticidade"]
    search_fields = ["codigo", "nome", "fabricante", "modelo", "n_serie"]
    ordering_fields = ["codigo", "nome", "criticidade", "estado", "data_instalacao"]

    @extend_schema(responses={200: HistoricoEquipamentoSerializer})
    @action(detail=True, methods=["get"], url_path="historico")
    def historico(self, request, pk=None):
        """Devolve o resumo do equipamento e o histórico de ordens/paragens."""
        equipamento = self.get_object()
        ordens_qs = equipamento.ordens.select_related("atribuida_a", "execucao").order_by(
            "-criada_em"
        )
        total_paragem = 0
        ordens = []
        for ordem in ordens_qs:
            execucao = getattr(ordem, "execucao", None)
            if execucao and execucao.houve_paragem:
                total_paragem += execucao.minutos_paragem
            ordens.append(
                {
                    "id": str(ordem.id),
                    "tipo": ordem.tipo,
                    "tipo_rotulo": ordem.get_tipo_display(),
                    "prioridade": ordem.prioridade,
                    "estado": ordem.estado,
                    "estado_rotulo": ordem.get_estado_display(),
                    "descricao": ordem.descricao,
                    "atribuida_a_nome": ordem.atribuida_a.nome if ordem.atribuida_a else None,
                    "criada_em": ordem.criada_em.isoformat(),
                }
            )
        dados = {
            "equipamento": EquipamentoSerializer(equipamento).data,
            "ordens": ordens,
            "total_paragem_minutos": total_paragem,
        }
        return Response(dados)
