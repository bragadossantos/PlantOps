import pytest
from django.urls import reverse
from rest_framework.test import APIClient

from apps.equipamentos.models import Area, Equipamento, Site, TipoEquipamento
from apps.ordens.models import EstadoOrdem, OrdemEstadoHistorico, PrioridadeOrdem, TipoOrdem
from apps.utilizadores.models import PerfilUtilizador, Utilizador


@pytest.fixture
def cenario_ordens():
    site = Site.objects.create(nome="Fábrica Central")
    area = Area.objects.create(site=site, nome="Câmaras")
    equipamento = Equipamento.objects.create(
        area=area,
        codigo="CF-201",
        nome="Câmara Frigorífica 201",
        tipo=TipoEquipamento.CAMARA_FRIGORIFICA,
    )
    supervisor = Utilizador.objects.create_user(
        email="sup-os@plantops.local",
        nome="Marta Sup",
        perfil=PerfilUtilizador.SUPERVISOR,
        password="SenhaSegura123!",
    )
    tecnico_a = Utilizador.objects.create_user(
        email="teca-os@plantops.local",
        nome="João Técnico",
        perfil=PerfilUtilizador.TECNICO,
        password="SenhaSegura123!",
    )
    tecnico_b = Utilizador.objects.create_user(
        email="tecb-os@plantops.local",
        nome="Rui Técnico",
        perfil=PerfilUtilizador.TECNICO,
        password="SenhaSegura123!",
    )
    return {
        "equipamento": equipamento,
        "supervisor": supervisor,
        "tecnico_a": tecnico_a,
        "tecnico_b": tecnico_b,
    }


@pytest.mark.django_db
def test_ciclo_completo_ordem_e_auditoria_historico(cenario_ordens):
    cliente = APIClient()
    supervisor = cenario_ordens["supervisor"]
    tecnico = cenario_ordens["tecnico_a"]
    eq = cenario_ordens["equipamento"]

    # 1. Supervisor cria ordem -> aberta
    cliente.force_authenticate(user=supervisor)
    resp_criacao = cliente.post(
        reverse("ordem-list"),
        {
            "equipamento": eq.id,
            "tipo": TipoOrdem.CORRETIVA,
            "prioridade": PrioridadeOrdem.ALTA,
            "descricao": "Alarme de temperatura elevada.",
        },
        format="json",
    )
    assert resp_criacao.status_code == 201
    ordem_id = resp_criacao.json()["id"]
    assert resp_criacao.json()["estado"] == EstadoOrdem.ABERTA

    # 2. Supervisor atribui ao técnico -> atribuida
    resp_atribuir = cliente.post(
        reverse("ordem-atribuir", kwargs={"pk": ordem_id}),
        {"tecnico": tecnico.id, "observacao": "Atribuída com prioridade."},
        format="json",
    )
    assert resp_atribuir.status_code == 200
    assert resp_atribuir.json()["estado"] == EstadoOrdem.ATRIBUIDA

    # 3. Técnico inicia -> em_execucao
    cliente.force_authenticate(user=tecnico)
    resp_iniciar = cliente.post(
        reverse("ordem-iniciar", kwargs={"pk": ordem_id}),
        {"observacao": "A inspecionar evaporador."},
        format="json",
    )
    assert resp_iniciar.status_code == 200
    assert resp_iniciar.json()["estado"] == EstadoOrdem.EM_EXECUCAO

    # 4. Técnico conclui -> concluida
    resp_concluir = cliente.post(
        reverse("ordem-concluir", kwargs={"pk": ordem_id}),
        {"observacao": "Válvula substituída."},
        format="json",
    )
    assert resp_concluir.status_code == 200
    assert resp_concluir.json()["estado"] == EstadoOrdem.CONCLUIDA
    assert resp_concluir.json()["concluida_em"] is not None

    # 5. Supervisor aprova -> aprovada
    cliente.force_authenticate(user=supervisor)
    resp_aprovar = cliente.post(
        reverse("ordem-aprovar", kwargs={"pk": ordem_id}),
        {"observacao": "Validado no local."},
        format="json",
    )
    assert resp_aprovar.status_code == 200
    assert resp_aprovar.json()["estado"] == EstadoOrdem.APROVADA
    assert resp_aprovar.json()["aprovada_em"] is not None

    # Verificar trilha completa de auditoria
    historico = list(
        OrdemEstadoHistorico.objects.filter(ordem_id=ordem_id).values_list(
            "estado_anterior", "estado_novo"
        )
    )
    assert historico == [
        ("", "aberta"),
        ("aberta", "atribuida"),
        ("atribuida", "em_execucao"),
        ("em_execucao", "concluida"),
        ("concluida", "aprovada"),
    ]

    # Verificar histórico do equipamento atualizado
    resp_hist_eq = cliente.get(reverse("equipamento-historico", kwargs={"pk": eq.id}))
    assert resp_hist_eq.status_code == 200
    assert len(resp_hist_eq.json()["ordens"]) == 1
    assert resp_hist_eq.json()["ordens"][0]["id"] == ordem_id


@pytest.mark.django_db
def test_transicao_invalida_e_cancelamento_apos_conclusao_falham(cenario_ordens):
    cliente = APIClient()
    supervisor = cenario_ordens["supervisor"]
    tecnico = cenario_ordens["tecnico_a"]

    cliente.force_authenticate(user=supervisor)
    ordem_id = cliente.post(
        reverse("ordem-list"),
        {
            "equipamento": cenario_ordens["equipamento"].id,
            "descricao": "Falha no compressor.",
        },
        format="json",
    ).json()["id"]

    # Não pode aprovar diretamente uma ordem aberta
    assert cliente.post(reverse("ordem-aprovar", kwargs={"pk": ordem_id})).status_code == 400

    # Não pode atribuir a um supervisor
    resp_sup = cliente.post(
        reverse("ordem-atribuir", kwargs={"pk": ordem_id}),
        {"tecnico": supervisor.id},
        format="json",
    )
    assert resp_sup.status_code == 400

    # Avançar até concluída
    cliente.post(
        reverse("ordem-atribuir", kwargs={"pk": ordem_id}),
        {"tecnico": tecnico.id},
        format="json",
    )
    cliente.force_authenticate(user=tecnico)
    cliente.post(reverse("ordem-iniciar", kwargs={"pk": ordem_id}))
    cliente.post(reverse("ordem-concluir", kwargs={"pk": ordem_id}))

    # Cancelamento não é permitido após conclusão
    cliente.force_authenticate(user=supervisor)
    assert cliente.post(reverse("ordem-cancelar", kwargs={"pk": ordem_id})).status_code == 400


@pytest.mark.django_db
def test_cancelamento_permitido_enquanto_aberta(cenario_ordens):
    cliente = APIClient()
    cliente.force_authenticate(user=cenario_ordens["supervisor"])

    ordem_id = cliente.post(
        reverse("ordem-list"),
        {
            "equipamento": cenario_ordens["equipamento"].id,
            "descricao": "Ordem duplicada.",
        },
        format="json",
    ).json()["id"]

    resp = cliente.post(
        reverse("ordem-cancelar", kwargs={"pk": ordem_id}),
        {"observacao": "Cancelada por duplicação."},
        format="json",
    )
    assert resp.status_code == 200
    assert resp.json()["estado"] == EstadoOrdem.CANCELADA


@pytest.mark.django_db
def test_tecnico_ve_apenas_suas_ordens_e_nao_pode_criar(cenario_ordens):
    cliente = APIClient()
    supervisor = cenario_ordens["supervisor"]
    tecnico_a = cenario_ordens["tecnico_a"]
    tecnico_b = cenario_ordens["tecnico_b"]

    cliente.force_authenticate(user=supervisor)
    ordem_a = cliente.post(
        reverse("ordem-list"),
        {"equipamento": cenario_ordens["equipamento"].id, "descricao": "OS Técnico A"},
        format="json",
    ).json()["id"]
    cliente.post(
        reverse("ordem-atribuir", kwargs={"pk": ordem_a}),
        {"tecnico": tecnico_a.id},
        format="json",
    )

    # Técnico B não vê a ordem do Técnico A e não pode iniciar
    cliente.force_authenticate(user=tecnico_b)
    assert cliente.get(reverse("ordem-list")).json() == []
    assert cliente.post(reverse("ordem-iniciar", kwargs={"pk": ordem_a})).status_code == 404
    assert (
        cliente.post(
            reverse("ordem-list"),
            {"equipamento": cenario_ordens["equipamento"].id, "descricao": "Tentativa"},
            format="json",
        ).status_code
        == 403
    )

    # Técnico A vê a sua ordem
    cliente.force_authenticate(user=tecnico_a)
    lista_a = cliente.get(reverse("ordem-list")).json()
    assert len(lista_a) == 1
    assert lista_a[0]["id"] == ordem_a
