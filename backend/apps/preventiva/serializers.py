from rest_framework import serializers

from .models import PlanoPreventivo


class PlanoPreventivoSerializer(serializers.ModelSerializer):
    equipamento_codigo = serializers.CharField(source="equipamento.codigo", read_only=True)
    equipamento_nome = serializers.CharField(source="equipamento.nome", read_only=True)
    area_nome = serializers.CharField(source="equipamento.area.nome", read_only=True)
    procedimento_titulo = serializers.CharField(
        source="procedimento.titulo",
        read_only=True,
        default=None,
    )

    class Meta:
        model = PlanoPreventivo
        fields = [
            "id",
            "equipamento",
            "equipamento_codigo",
            "equipamento_nome",
            "area_nome",
            "procedimento",
            "procedimento_titulo",
            "titulo",
            "intervalo_dias",
            "proxima_data",
            "ativo",
            "criado_em",
            "atualizado_em",
        ]
        read_only_fields = ["id", "criado_em", "atualizado_em"]


class GerarPreventivasResultadoSerializer(serializers.Serializer):
    geradas = serializers.IntegerField()
    ordens_ids = serializers.ListField(child=serializers.UUIDField())
