from rest_framework import serializers

from .models import PassoProcedimento, Procedimento


class PassoProcedimentoSerializer(serializers.ModelSerializer):
    tipo_resposta_rotulo = serializers.CharField(
        source="get_tipo_resposta_display",
        read_only=True,
    )

    class Meta:
        model = PassoProcedimento
        fields = ["id", "ordem", "descricao", "tipo_resposta", "tipo_resposta_rotulo"]


class ProcedimentoSerializer(serializers.ModelSerializer):
    passos = PassoProcedimentoSerializer(many=True, read_only=True)
    tipo_equipamento_rotulo = serializers.CharField(
        source="get_tipo_equipamento_display",
        read_only=True,
    )

    class Meta:
        model = Procedimento
        fields = [
            "id",
            "tipo_equipamento",
            "tipo_equipamento_rotulo",
            "titulo",
            "versao",
            "ativo",
            "passos",
            "criado_em",
            "atualizado_em",
        ]
        read_only_fields = ["id", "criado_em", "atualizado_em"]
