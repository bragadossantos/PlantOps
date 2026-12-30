from drf_spectacular.utils import extend_schema
from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.utilizadores.models import PerfilUtilizador
from apps.utilizadores.permissoes import ESupervisorOuSuperior

from .models import Anexo, OrdemServico
from .serializers import (
    AnexoSerializer,
    AtribuirOrdemSerializer,
    ConcluirOrdemSerializer,
    CriarOrdemSerializer,
    EnviarAnexoSerializer,
    OrdemServicoSerializer,
    TransicaoObservacaoSerializer,
)
from .servicos import (
    aprovar_ordem,
    atribuir_ordem,
    cancelar_ordem,
    concluir_ordem,
    iniciar_ordem,
    registar_criacao_ordem,
)


class OrdemServicoViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.CreateModelMixin,
    viewsets.GenericViewSet,
):
    """Gestão do ciclo de vida das ordens de serviço com execução e anexos."""

    filterset_fields = ["estado", "tipo", "prioridade", "equipamento", "atribuida_a"]
    search_fields = ["descricao", "equipamento__codigo", "equipamento__nome"]
    ordering_fields = ["criada_em", "prazo", "prioridade", "estado"]

    def get_queryset(self):
        qs = OrdemServico.objects.select_related(
            "equipamento",
            "equipamento__area",
            "criada_por",
            "atribuida_a",
            "execucao__tecnico",
        ).prefetch_related(
            "historico_estados__alterado_por",
            "execucao__respostas__passo",
            "anexos__enviado_por",
        )
        if self.request.user.perfil == PerfilUtilizador.TECNICO:
            return qs.filter(atribuida_a=self.request.user)
        return qs

    def get_permissions(self):
        if self.action in {"create", "atribuir", "aprovar", "cancelar"}:
            return [IsAuthenticated(), ESupervisorOuSuperior()]
        return [IsAuthenticated()]

    def get_serializer_class(self):
        if self.action == "create":
            return CriarOrdemSerializer
        return OrdemServicoSerializer

    def create(self, request, *args, **kwargs):
        serializer = CriarOrdemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        ordem = serializer.save(criada_por=request.user)
        registar_criacao_ordem(ordem, autor=request.user)
        return Response(
            OrdemServicoSerializer(ordem, context={"request": request}).data,
            status=201,
        )

    def _garantir_tecnico_atribuido(self, ordem: OrdemServico, utilizador) -> None:
        if ordem.atribuida_a_id != utilizador.id:
            raise PermissionDenied("Apenas o técnico atribuído pode executar esta ação.")

    @extend_schema(request=AtribuirOrdemSerializer, responses={200: OrdemServicoSerializer})
    @action(detail=True, methods=["post"], url_path="atribuir")
    def atribuir(self, request, pk=None):
        ordem = self.get_object()
        serializer = AtribuirOrdemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        ordem = atribuir_ordem(
            ordem=ordem,
            tecnico=serializer.validated_data["tecnico"],
            autor=request.user,
            observacao=serializer.validated_data["observacao"],
        )
        return Response(OrdemServicoSerializer(ordem, context={"request": request}).data)

    @extend_schema(request=TransicaoObservacaoSerializer, responses={200: OrdemServicoSerializer})
    @action(detail=True, methods=["post"], url_path="iniciar")
    def iniciar(self, request, pk=None):
        ordem = self.get_object()
        self._garantir_tecnico_atribuido(ordem, request.user)
        serializer = TransicaoObservacaoSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        ordem = iniciar_ordem(
            ordem=ordem,
            autor=request.user,
            observacao=serializer.validated_data["observacao"],
        )
        ordem = self.get_queryset().get(pk=ordem.pk)
        return Response(OrdemServicoSerializer(ordem, context={"request": request}).data)

    @extend_schema(request=ConcluirOrdemSerializer, responses={200: OrdemServicoSerializer})
    @action(detail=True, methods=["post"], url_path="concluir")
    def concluir(self, request, pk=None):
        ordem = self.get_object()
        self._garantir_tecnico_atribuido(ordem, request.user)
        serializer = ConcluirOrdemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        ordem = concluir_ordem(
            ordem=ordem,
            autor=request.user,
            observacao=serializer.validated_data["observacao"],
            houve_paragem=serializer.validated_data["houve_paragem"],
            minutos_paragem=serializer.validated_data["minutos_paragem"],
            causa_avaria=serializer.validated_data["causa_avaria"],
            notas=serializer.validated_data["notas"],
            respostas=serializer.validated_data["respostas"],
        )
        ordem = self.get_queryset().get(pk=ordem.pk)
        return Response(OrdemServicoSerializer(ordem, context={"request": request}).data)

    @extend_schema(request=TransicaoObservacaoSerializer, responses={200: OrdemServicoSerializer})
    @action(detail=True, methods=["post"], url_path="aprovar")
    def aprovar(self, request, pk=None):
        ordem = self.get_object()
        serializer = TransicaoObservacaoSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        ordem = aprovar_ordem(
            ordem=ordem,
            autor=request.user,
            observacao=serializer.validated_data["observacao"],
        )
        return Response(OrdemServicoSerializer(ordem, context={"request": request}).data)

    @extend_schema(request=TransicaoObservacaoSerializer, responses={200: OrdemServicoSerializer})
    @action(detail=True, methods=["post"], url_path="cancelar")
    def cancelar(self, request, pk=None):
        ordem = self.get_object()
        serializer = TransicaoObservacaoSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        ordem = cancelar_ordem(
            ordem=ordem,
            autor=request.user,
            observacao=serializer.validated_data["observacao"],
        )
        return Response(OrdemServicoSerializer(ordem, context={"request": request}).data)

    @extend_schema(request=EnviarAnexoSerializer, responses={201: AnexoSerializer})
    @action(
        detail=True,
        methods=["get", "post"],
        url_path="anexos",
        parser_classes=[MultiPartParser, FormParser, JSONParser],
    )
    def anexos(self, request, pk=None):
        ordem = self.get_object()
        if request.method == "GET":
            serializer = AnexoSerializer(
                ordem.anexos.all(),
                many=True,
                context={"request": request},
            )
            return Response(serializer.data)

        self._garantir_tecnico_atribuido(ordem, request.user)
        entrada = EnviarAnexoSerializer(data=request.data)
        entrada.is_valid(raise_exception=True)
        anexo = Anexo.objects.create(
            ordem=ordem,
            ficheiro=entrada.validated_data["ficheiro"],
            tipo=entrada.validated_data["tipo"],
            enviado_por=request.user,
        )
        return Response(
            AnexoSerializer(anexo, context={"request": request}).data,
            status=201,
        )
