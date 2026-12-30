from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Utilizador


class UtilizadorSerializer(serializers.ModelSerializer):
    """Serializer público para leitura de dados do utilizador."""

    perfil_rotulo = serializers.CharField(source="get_perfil_display", read_only=True)
    area_nome = serializers.CharField(source="area.nome", read_only=True, default=None)

    class Meta:
        model = Utilizador
        fields = [
            "id",
            "email",
            "nome",
            "perfil",
            "perfil_rotulo",
            "area",
            "area_nome",
            "is_active",
            "criado_em",
        ]
        read_only_fields = ["id", "perfil_rotulo", "area_nome", "criado_em"]


class CriarUtilizadorSerializer(serializers.ModelSerializer):
    """Serializer de criação/atualização administrativa de utilizadores."""

    password = serializers.CharField(write_only=True, min_length=8, required=False)

    class Meta:
        model = Utilizador
        fields = [
            "id",
            "email",
            "nome",
            "perfil",
            "area",
            "is_active",
            "password",
        ]
        read_only_fields = ["id"]

    def validate(self, attrs):
        if self.instance is None and not attrs.get("password"):
            raise serializers.ValidationError({"password": "A palavra-passe é obrigatória."})
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        return Utilizador.objects.create_user(password=password, **validated_data)

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)
        for campo, valor in validated_data.items():
            setattr(instance, campo, valor)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class ObterTokenSerializer(TokenObtainPairSerializer):
    """Inclui resumo do utilizador na resposta de login JWT."""

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["perfil"] = user.perfil
        token["nome"] = user.nome
        return token

    def validate(self, attrs):
        dados = super().validate(attrs)
        dados["utilizador"] = UtilizadorSerializer(self.user).data
        return dados
