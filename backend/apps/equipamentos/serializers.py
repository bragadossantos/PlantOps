from rest_framework import serializers

from .models import Area, Equipamento, Site


class SiteSerializer(serializers.ModelSerializer):
    total_areas = serializers.IntegerField(source="areas.count", read_only=True)

    class Meta:
        model = Site
        fields = [
            "id",
            "nome",
            "localizacao",
            "total_areas",
            "criado_em",
            "atualizado_em",
        ]
        read_only_fields = ["id", "total_areas", "criado_em", "atualizado_em"]


class AreaSerializer(serializers.ModelSerializer):
    site_nome = serializers.CharField(source="site.nome", read_only=True)
    total_equipamentos = serializers.IntegerField(source="equipamentos.count", read_only=True)

    class Meta:
        model = Area
        fields = [
            "id",
            "site",
            "site_nome",
            "nome",
            "descricao",
            "total_equipamentos",
            "criado_em",
            "atualizado_em",
        ]
        read_only_fields = ["id", "site_nome", "total_equipamentos", "criado_em", "atualizado_em"]


class EquipamentoSerializer(serializers.ModelSerializer):
    area_nome = serializers.CharField(source="area.nome", read_only=True)
    site_id = serializers.IntegerField(source="area.site_id", read_only=True)
    site_nome = serializers.CharField(source="area.site.nome", read_only=True)
    tipo_rotulo = serializers.CharField(source="get_tipo_display", read_only=True)
    criticidade_rotulo = serializers.CharField(source="get_criticidade_display", read_only=True)
    estado_rotulo = serializers.CharField(source="get_estado_display", read_only=True)

    class Meta:
        model = Equipamento
        fields = [
            "id",
            "area",
            "area_nome",
            "site_id",
            "site_nome",
            "codigo",
            "nome",
            "tipo",
            "tipo_rotulo",
            "fabricante",
            "modelo",
            "n_serie",
            "criticidade",
            "criticidade_rotulo",
            "estado",
            "estado_rotulo",
            "data_instalacao",
            "observacoes",
            "criado_em",
            "atualizado_em",
        ]
        read_only_fields = [
            "id",
            "area_nome",
            "site_id",
            "site_nome",
            "tipo_rotulo",
            "criticidade_rotulo",
            "estado_rotulo",
            "criado_em",
            "atualizado_em",
        ]


class HistoricoEquipamentoSerializer(serializers.Serializer):
    equipamento = EquipamentoSerializer()
    ordens = serializers.ListField(child=serializers.DictField())
    total_paragem_minutos = serializers.IntegerField()
