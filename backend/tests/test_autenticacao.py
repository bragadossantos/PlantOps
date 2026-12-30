import pytest
from django.urls import reverse
from rest_framework.test import APIClient

from apps.utilizadores.models import PerfilUtilizador, Utilizador
from apps.utilizadores.permissoes import (
    EAdministrador,
    EGestorOuSupervisor,
    ESupervisorOuSuperior,
    ETecnico,
)


@pytest.fixture
def criar_utilizador():
    def _criar(email: str, nome: str, perfil: str, password: str = "SenhaSegura123!"):
        return Utilizador.objects.create_user(
            email=email,
            nome=nome,
            perfil=perfil,
            password=password,
        )

    return _criar


@pytest.mark.django_db
def test_login_jwt_retorna_tokens_e_perfil(criar_utilizador):
    criar_utilizador("tec@plantops.local", "João Técnico", PerfilUtilizador.TECNICO)
    cliente = APIClient()

    resposta = cliente.post(
        reverse("token_obter"),
        {"email": "tec@plantops.local", "password": "SenhaSegura123!"},
        format="json",
    )

    assert resposta.status_code == 200
    dados = resposta.json()
    assert "access" in dados
    assert "refresh" in dados
    assert dados["utilizador"]["email"] == "tec@plantops.local"
    assert dados["utilizador"]["perfil"] == PerfilUtilizador.TECNICO


@pytest.mark.django_db
def test_perfil_atual_exige_autenticacao():
    cliente = APIClient()
    resposta = cliente.get(reverse("perfil_atual"))
    assert resposta.status_code == 401


@pytest.mark.django_db
def test_refresh_token_devolve_novo_access(criar_utilizador):
    criar_utilizador("sup@plantops.local", "Marta Sup", PerfilUtilizador.SUPERVISOR)
    cliente = APIClient()

    login = cliente.post(
        reverse("token_obter"),
        {"email": "sup@plantops.local", "password": "SenhaSegura123!"},
        format="json",
    )
    refresh = login.json()["refresh"]

    resposta = cliente.post(
        reverse("token_renovar"),
        {"refresh": refresh},
        format="json",
    )

    assert resposta.status_code == 200
    assert "access" in resposta.json()


@pytest.mark.django_db
def test_apenas_admin_gere_utilizadores(criar_utilizador):
    admin = criar_utilizador("admin@plantops.local", "Ana Admin", PerfilUtilizador.ADMIN)
    tecnico = criar_utilizador("tec2@plantops.local", "Rui Técnico", PerfilUtilizador.TECNICO)
    cliente = APIClient()

    cliente.force_authenticate(user=tecnico)
    assert cliente.get(reverse("utilizador-list")).status_code == 403

    cliente.force_authenticate(user=admin)
    lista = cliente.get(reverse("utilizador-list"))
    assert lista.status_code == 200
    assert len(lista.json()) == 2

    criacao = cliente.post(
        reverse("utilizador-list"),
        {
            "email": "novo@plantops.local",
            "nome": "Novo Gestor",
            "perfil": PerfilUtilizador.GESTOR,
            "password": "OutraSenha123!",
        },
        format="json",
    )
    assert criacao.status_code == 201
    assert criacao.json()["perfil"] == PerfilUtilizador.GESTOR


@pytest.mark.django_db
@pytest.mark.parametrize(
    ("permissao_cls", "perfil", "esperado"),
    [
        (EAdministrador, PerfilUtilizador.ADMIN, True),
        (EAdministrador, PerfilUtilizador.SUPERVISOR, False),
        (ESupervisorOuSuperior, PerfilUtilizador.SUPERVISOR, True),
        (ESupervisorOuSuperior, PerfilUtilizador.ADMIN, True),
        (ESupervisorOuSuperior, PerfilUtilizador.GESTOR, False),
        (EGestorOuSupervisor, PerfilUtilizador.GESTOR, True),
        (EGestorOuSupervisor, PerfilUtilizador.SUPERVISOR, True),
        (EGestorOuSupervisor, PerfilUtilizador.ADMIN, True),
        (EGestorOuSupervisor, PerfilUtilizador.TECNICO, False),
        (ETecnico, PerfilUtilizador.TECNICO, True),
        (ETecnico, PerfilUtilizador.GESTOR, False),
    ],
)
def test_matriz_permissoes_por_perfil(rf, criar_utilizador, permissao_cls, perfil, esperado):
    utilizador = criar_utilizador(
        f"{perfil}-{permissao_cls.__name__}@plantops.local",
        f"User {perfil}",
        perfil,
    )
    request = rf.get("/")
    request.user = utilizador
    assert permissao_cls().has_permission(request, None) is esperado
