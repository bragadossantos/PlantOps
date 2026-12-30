from rest_framework import serializers

from apps.utilizadores.models import Utilizador

from .models import OrdemEstadoHistorico, OrdemServico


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
        ]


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
