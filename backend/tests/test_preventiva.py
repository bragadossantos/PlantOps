from datetime import date, timedelta

import pytest
from django.core.management import call_command
from django.urls import reverse
from rest_framework.test import APIClient

from apps.equipamentos.models import Area, Equipamento, Site, TipoEquipamento
from apps.ordens.models import OrdemServico, TipoOrdem
from apps.preventiva.models import PlanoPreventivo
from apps.utilizadores.models import PerfilUtilizador, Utilizador


@pytest.fixture
def cenario_preventiva():
    site = Site.objects.create(nome="Fábrica Sul")
    area = Area.objects.create(site=site, nome="Sala de Máquinas")
    eq = Equipamento.objects.create(
        area=area,
        codigo="CP-401",
        nome="Compressor 401",
        tipo=TipoEquipamento.COMPRESSOR,
    )
    supervisor = Utilizador.objects.create_user(
        email="sup-prev@plantops.local",
        nome="Marta Sup",
        perfil=PerfilUtilizador.SUPERVISOR,
        password="SenhaSegura123!",
    )
    tecnico = Utilizador.objects.create_user(
        email="tec-prev@plantops.local",
        nome="João Técnico",
        perfil=PerfilUtilizador.TECNICO,
        password="SenhaSegura123!",
    )
    return {"equipamento": eq, "supervisor": supervisor, "tecnico": tecnico}


@pytest.mark.django_db
def test_gerar_preventivas_por_data_e_sem_duplicar(cenario_preventiva):
    eq = cenario_preventiva["equipamento"]
    hoje = date(2026, 12, 30)

    plano_vencido = PlanoPreventivo.objects.create(
        equipamento=eq,
        titulo="Revisão mensal do compressor",
        intervalo_dias=30,
        proxima_data=hoje,
        ativo=True,
    )
    PlanoPreventivo.objects.create(
        equipamento=eq,
        titulo="Revisão futura",
        intervalo_dias=90,
        proxima_data=hoje + timedelta(days=10),
        ativo=True,
    )
    PlanoPreventivo.objects.create(
        equipamento=eq,
        titulo="Plano desativado",
        intervalo_dias=15,
        proxima_data=hoje - timedelta(days=5),
        ativo=False,
    )

    # Primeira execução gera exatamente 1 ordem e avança proxima_data em 30 dias
    call_command("gerar_preventivas", data="2026-12-30")
    assert OrdemServico.objects.filter(tipo=TipoOrdem.PREVENTIVA).count() == 1

    plano_vencido.refresh_from_db()
    assert plano_vencido.proxima_data == hoje + timedelta(days=30)

    # Segunda execução na mesma data não duplica
    call_command("gerar_preventivas", data="2026-12-30")
    assert OrdemServico.objects.filter(tipo=TipoOrdem.PREVENTIVA).count() == 1


@pytest.mark.django_db
def test_permissoes_planos_preventivos(cenario_preventiva):
    cliente = APIClient()
    eq = cenario_preventiva["equipamento"]

    # Técnico não pode criar plano nem acionar geração
    cliente.force_authenticate(user=cenario_preventiva["tecnico"])
    assert (
        cliente.post(
            reverse("plano-list"),
            {
                "equipamento": eq.id,
                "titulo": "Tentativa",
                "intervalo_dias": 7,
                "proxima_data": "2026-12-30",
            },
            format="json",
        ).status_code
        == 403
    )
    assert cliente.post(reverse("plano-gerar")).status_code == 403

    # Supervisor pode criar plano e gerar
    cliente.force_authenticate(user=cenario_preventiva["supervisor"])
    resp_criar = cliente.post(
        reverse("plano-list"),
        {
            "equipamento": eq.id,
            "titulo": "Inspeção semanal",
            "intervalo_dias": 7,
            "proxima_data": "2026-12-20",
        },
        format="json",
    )
    assert resp_criar.status_code == 201

    resp_gerar = cliente.post(reverse("plano-gerar"))
    assert resp_gerar.status_code == 200
    assert resp_gerar.json()["geradas"] == 1
