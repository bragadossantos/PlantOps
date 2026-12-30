from rest_framework import serializers

from apps.procedimentos.models import PassoProcedimento, Procedimento
from apps.procedimentos.serializers import ProcedimentoSerializer
from apps.utilizadores.models import Utilizador

from .models import Anexo, Execucao, OrdemEstadoHistorico, OrdemServico, RespostaPasso


class OrdemEstadoHistoricoSerializer(serializers.ModelSerializer):
    alterado_por_nome = serializers.CharField(source="alterado_por.nome", read_only=True)

    class Meta:
        model = OrdemEstadoHistorico
        fields = [
            "id",
            "estado_anterior",
            "estado_novo",
            "alterado_por",
            "alterado_por_nome",
            "alterado_em",
            "observacao",
        ]


class RespostaPassoSerializer(serializers.ModelSerializer):
    passo_descricao = serializers.CharField(source="passo.descricao", read_only=True)
    passo_ordem = serializers.IntegerField(source="passo.ordem", read_only=True)

    class Meta:
        model = RespostaPasso
        fields = ["id", "passo", "passo_ordem", "passo_descricao", "valor", "conforme"]


class ExecucaoSerializer(serializers.ModelSerializer):
    tecnico_nome = serializers.CharField(source="tecnico.nome", read_only=True)
    respostas = RespostaPassoSerializer(many=True, read_only=True)

    class Meta:
        model = Execucao
        fields = [
            "id",
            "tecnico",
            "tecnico_nome",
            "inicio",
            "fim",
            "houve_paragem",
            "minutos_paragem",
            "causa_avaria",
            "notas",
            "respostas",
        ]


class AnexoSerializer(serializers.ModelSerializer):
    enviado_por_nome = serializers.CharField(source="enviado_por.nome", read_only=True)
    url = serializers.SerializerMethodField()

    class Meta:
        model = Anexo
        fields = ["id", "tipo", "url", "enviado_por", "enviado_por_nome", "enviado_em"]

    def get_url(self, obj: Anexo) -> str:
        request = self.context.get("request")
        if request is not None:
            return request.build_absolute_uri(obj.ficheiro.url)
        return obj.ficheiro.url


class OrdemServicoSerializer(serializers.ModelSerializer):
    equipamento_codigo = serializers.CharField(source="equipamento.codigo", read_only=True)
    equipamento_nome = serializers.CharField(source="equipamento.nome", read_only=True)
    area_nome = serializers.CharField(source="equipamento.area.nome", read_only=True)
    tipo_rotulo = serializers.CharField(source="get_tipo_display", read_only=True)
    prioridade_rotulo = serializers.CharField(source="get_prioridade_display", read_only=True)
    estado_rotulo = serializers.CharField(source="get_estado_display", read_only=True)
    criada_por_nome = serializers.CharField(source="criada_por.nome", read_only=True)
    atribuida_a_nome = serializers.CharField(
        source="atribuida_a.nome", read_only=True, default=None
    )
    historico_estados = OrdemEstadoHistoricoSerializer(many=True, read_only=True)
    execucao = ExecucaoSerializer(read_only=True)
    anexos = AnexoSerializer(many=True, read_only=True)
    procedimento_sugerido = serializers.SerializerMethodField()

    class Meta:
        model = OrdemServico
        fields = [
            "id",
            "equipamento",
            "equipamento_codigo",
            "equipamento_nome",
            "area_nome",
            "tipo",
            "tipo_rotulo",
            "prioridade",
            "prioridade_rotulo",
            "estado",
            "estado_rotulo",
            "descricao",
            "criada_por",
            "criada_por_nome",
            "atribuida_a",
            "atribuida_a_nome",
            "criada_em",
            "atualizada_em",
            "prazo",
            "concluida_em",
            "aprovada_em",
            "historico_estados",
            "execucao",
            "anexos",
            "procedimento_sugerido",
        ]
        read_only_fields = [
            "id",
            "estado",
            "criada_por",
            "atribuida_a",
            "criada_em",
            "atualizada_em",
            "concluida_em",
            "aprovada_em",
            "historico_estados",
            "execucao",
            "anexos",
            "procedimento_sugerido",
        ]

    def get_procedimento_sugerido(self, obj: OrdemServico):
        proc = (
            Procedimento.objects.prefetch_related("passos")
            .filter(tipo_equipamento=obj.equipamento.tipo, ativo=True)
            .order_by("-versao")
            .first()
        )
        if not proc:
            return None
        return ProcedimentoSerializer(proc).data


class CriarOrdemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrdemServico
        fields = ["id", "equipamento", "tipo", "prioridade", "descricao", "prazo"]
        read_only_fields = ["id"]


class AtribuirOrdemSerializer(serializers.Serializer):
    tecnico = serializers.PrimaryKeyRelatedField(queryset=Utilizador.objects.filter(is_active=True))
    observacao = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")


class TransicaoObservacaoSerializer(serializers.Serializer):
    observacao = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")


class RespostaPassoEntradaSerializer(serializers.Serializer):
    passo = serializers.PrimaryKeyRelatedField(queryset=PassoProcedimento.objects.all())
    valor = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")
    conforme = serializers.BooleanField(required=False, allow_null=True, default=None)


class ConcluirOrdemSerializer(serializers.Serializer):
    observacao = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")
    houve_paragem = serializers.BooleanField(required=False, default=False)
    minutos_paragem = serializers.IntegerField(required=False, min_value=0, default=0)
    causa_avaria = serializers.CharField(
        max_length=200,
        required=False,
        allow_blank=True,
        default="",
    )
    notas = serializers.CharField(required=False, allow_blank=True, default="")
    respostas = RespostaPassoEntradaSerializer(many=True, required=False, default=list)


class EnviarAnexoSerializer(serializers.Serializer):
    ficheiro = serializers.FileField()
    tipo = serializers.CharField(max_length=30, required=False, default="foto")
