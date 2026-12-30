from rest_framework import viewsets
from rest_framework.permissions import SAFE_METHODS, IsAuthenticated

from apps.utilizadores.permissoes import ESupervisorOuSuperior

from .models import Procedimento
from .serializers import ProcedimentoSerializer


class ProcedimentoViewSet(viewsets.ModelViewSet):
    """Consulta e gestão de procedimentos padrão por tipo de equipamento."""

    queryset = Procedimento.objects.prefetch_related("passos").all()
    serializer_class = ProcedimentoSerializer
    filterset_fields = ["tipo_equipamento", "ativo"]
    search_fields = ["titulo"]
    ordering_fields = ["tipo_equipamento", "titulo", "versao"]

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [IsAuthenticated()]
        return [IsAuthenticated(), ESupervisorOuSuperior()]
