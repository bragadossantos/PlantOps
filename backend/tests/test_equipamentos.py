import pytest
from django.core.management import call_command
from django.urls import reverse
from rest_framework.test import APIClient

from apps.equipamentos.models import (
    Area,
    CriticidadeEquipamento,
    Equipamento,
    EstadoEquipamento,
    Site,
    TipoEquipamento,
)
from apps.utilizadores.models import PerfilUtilizador, Utilizador


@pytest.fixture
def utilizadores():
    admin = Utilizador.objects.create_user(
        email="admin-eq@plantops.local",
        nome="Ana Admin",
        perfil=PerfilUtilizador.ADMIN,
        password="SenhaSegura123!",
    )
    tecnico = Utilizador.objects.create_user(
        email="tec-eq@plantops.local",
        nome="Rui Técnico",
        perfil=PerfilUtilizador.TECNICO,
        password="SenhaSegura123!",
    )
    return {"admin": admin, "tecnico": tecnico}


@pytest.fixture
def cenario_equipamentos():
    site = Site.objects.create(nome="Fábrica Norte", localizacao="Luanda")
    area_frio = Area.objects.create(site=site, nome="Câmaras Frigoríficas")
    area_energia = Area.objects.create(site=site, nome="Energia")

    eq1 = Equipamento.objects.create(
        area=area_frio,
        codigo="CF-101",
        nome="Câmara Congelação 01",
        tipo=TipoEquipamento.CAMARA_FRIGORIFICA,
        fabricante="FrigoTech",
        modelo="FT-900",
        n_serie="SN-101",
        criticidade=CriticidadeEquipamento.A,
        estado=EstadoEquipamento.OPERACIONAL,
    )
    eq2 = Equipamento.objects.create(
        area=area_energia,
        codigo="GE-101",
        nome="Gerador Reserva 01",
        tipo=TipoEquipamento.GERADOR,
        fabricante="PowerGen",
        modelo="PG-500",
        n_serie="SN-202",
        criticidade=CriticidadeEquipamento.B,
        estado=EstadoEquipamento.AVARIADO,
    )
    return {
        "site": site,
        "area_frio": area_frio,
        "area_energia": area_energia,
        "eq1": eq1,
        "eq2": eq2,
    }


@pytest.mark.django_db
def test_leitura_equipamentos_exige_autenticacao(cenario_equipamentos):
    cliente = APIClient()
    assert cliente.get(reverse("equipamento-list")).status_code == 401


@pytest.mark.django_db
def test_tecnico_pode_ler_mas_nao_criar_equipamento(utilizadores, cenario_equipamentos):
    cliente = APIClient()
    cliente.force_authenticate(user=utilizadores["tecnico"])

    resposta_lista = cliente.get(reverse("equipamento-list"))
    assert resposta_lista.status_code == 200
    assert len(resposta_lista.json()) == 2

    resposta_criar = cliente.post(
        reverse("equipamento-list"),
        {
            "area": cenario_equipamentos["area_frio"].id,
            "codigo": "CF-999",
            "nome": "Nova Câmara",
            "tipo": TipoEquipamento.CAMARA_FRIGORIFICA,
        },
        format="json",
    )
    assert resposta_criar.status_code == 403


@pytest.mark.django_db
def test_admin_pode_criar_site_area_e_equipamento(utilizadores):
    cliente = APIClient()
    cliente.force_authenticate(user=utilizadores["admin"])

    site = cliente.post(
        reverse("site-list"),
        {"nome": "Unidade Sul", "localizacao": "Benguela"},
        format="json",
    )
    assert site.status_code == 201

    area = cliente.post(
        reverse("area-list"),
        {"site": site.json()["id"], "nome": "Sala de Compressores"},
        format="json",
    )
    assert area.status_code == 201

    equipamento = cliente.post(
        reverse("equipamento-list"),
        {
            "area": area.json()["id"],
            "codigo": "CP-501",
            "nome": "Compressor Alfa",
            "tipo": TipoEquipamento.COMPRESSOR,
            "criticidade": CriticidadeEquipamento.A,
            "estado": EstadoEquipamento.OPERACIONAL,
        },
        format="json",
    )
    assert equipamento.status_code == 201
    assert equipamento.json()["site_nome"] == "Unidade Sul"
    assert equipamento.json()["area_nome"] == "Sala de Compressores"


@pytest.mark.django_db
def test_filtros_e_pesquisa_de_equipamentos(utilizadores, cenario_equipamentos):
    cliente = APIClient()
    cliente.force_authenticate(user=utilizadores["tecnico"])

    por_estado = cliente.get(reverse("equipamento-list"), {"estado": EstadoEquipamento.AVARIADO})
    assert por_estado.status_code == 200
    assert [e["codigo"] for e in por_estado.json()] == ["GE-101"]

    por_criticidade = cliente.get(
        reverse("equipamento-list"), {"criticidade": CriticidadeEquipamento.A}
    )
    assert [e["codigo"] for e in por_criticidade.json()] == ["CF-101"]

    por_area = cliente.get(
        reverse("equipamento-list"), {"area": cenario_equipamentos["area_frio"].id}
    )
    assert [e["codigo"] for e in por_area.json()] == ["CF-101"]

    por_pesquisa = cliente.get(reverse("equipamento-list"), {"search": "FrigoTech"})
    assert [e["codigo"] for e in por_pesquisa.json()] == ["CF-101"]


@pytest.mark.django_db
def test_historico_equipamento_retorna_estrutura_inicial(utilizadores, cenario_equipamentos):
    cliente = APIClient()
    cliente.force_authenticate(user=utilizadores["tecnico"])

    eq = cenario_equipamentos["eq1"]
    resposta = cliente.get(reverse("equipamento-historico", kwargs={"pk": eq.id}))
    assert resposta.status_code == 200
    dados = resposta.json()
    assert dados["equipamento"]["codigo"] == "CF-101"
    assert dados["ordens"] == []
    assert dados["total_paragem_minutos"] == 0


@pytest.mark.django_db
def test_seed_demo_cria_40_equipamentos_idempotente():
    call_command("criar_dados_demo_equipamentos")
    assert Site.objects.count() == 1
    assert Area.objects.count() == 4
    assert Equipamento.objects.count() == 40

    # Segunda execução não deve duplicar registos
    call_command("criar_dados_demo_equipamentos")
    assert Site.objects.count() == 1
    assert Area.objects.count() == 4
    assert Equipamento.objects.count() == 40
