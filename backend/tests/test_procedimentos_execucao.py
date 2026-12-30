import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.urls import reverse
from rest_framework.test import APIClient

from apps.equipamentos.models import Area, Equipamento, Site, TipoEquipamento
from apps.ordens.models import EstadoOrdem
from apps.procedimentos.models import PassoProcedimento, Procedimento, TipoRespostaPasso
from apps.utilizadores.models import PerfilUtilizador, Utilizador


@pytest.fixture
def cenario_execucao():
    site = Site.objects.create(nome="Fábrica Frio")
    area = Area.objects.create(site=site, nome="Câmaras")
    equipamento = Equipamento.objects.create(
        area=area,
        codigo="CF-301",
        nome="Câmara 301",
        tipo=TipoEquipamento.CAMARA_FRIGORIFICA,
    )
    proc = Procedimento.objects.create(
        tipo_equipamento=TipoEquipamento.CAMARA_FRIGORIFICA,
        titulo="Inspeção Câmara",
        versao=1,
    )
    passo1 = PassoProcedimento.objects.create(
        procedimento=proc,
        ordem=1,
        descricao="Verificar vedação da porta",
        tipo_resposta=TipoRespostaPasso.OK,
    )
    passo2 = PassoProcedimento.objects.create(
        procedimento=proc,
        ordem=2,
        descricao="Temperatura (°C)",
        tipo_resposta=TipoRespostaPasso.VALOR,
    )
    supervisor = Utilizador.objects.create_user(
        email="sup-ex@plantops.local",
        nome="Marta Sup",
        perfil=PerfilUtilizador.SUPERVISOR,
        password="SenhaSegura123!",
    )
    tecnico = Utilizador.objects.create_user(
        email="tec-ex@plantops.local",
        nome="João Técnico",
        perfil=PerfilUtilizador.TECNICO,
        password="SenhaSegura123!",
    )
    return {
        "equipamento": equipamento,
        "proc": proc,
        "passo1": passo1,
        "passo2": passo2,
        "supervisor": supervisor,
        "tecnico": tecnico,
    }


@pytest.mark.django_db
def test_execucao_com_checklist_paragem_e_historico_equipamento(cenario_execucao):
    cliente = APIClient()
    supervisor = cenario_execucao["supervisor"]
    tecnico = cenario_execucao["tecnico"]
    eq = cenario_execucao["equipamento"]

    cliente.force_authenticate(user=supervisor)
    ordem_id = cliente.post(
        reverse("ordem-list"),
        {"equipamento": eq.id, "descricao": "Falha de refrigeração."},
        format="json",
    ).json()["id"]
    cliente.post(
        reverse("ordem-atribuir", kwargs={"pk": ordem_id}),
        {"tecnico": tecnico.id},
        format="json",
    )

    # Técnico inicia -> cria Execucao e devolve procedimento sugerido
    cliente.force_authenticate(user=tecnico)
    resp_iniciar = cliente.post(reverse("ordem-iniciar", kwargs={"pk": ordem_id}))
    assert resp_iniciar.status_code == 200
    assert resp_iniciar.json()["execucao"] is not None
    assert resp_iniciar.json()["procedimento_sugerido"]["titulo"] == "Inspeção Câmara"

    # Técnico conclui com respostas da checklist e paragem de 45 min
    resp_concluir = cliente.post(
        reverse("ordem-concluir", kwargs={"pk": ordem_id}),
        {
            "houve_paragem": True,
            "minutos_paragem": 45,
            "causa_avaria": "Fuga de gás",
            "notas": "Soldadura efetuada e carga reposta.",
            "respostas": [
                {"passo": cenario_execucao["passo1"].id, "conforme": True, "valor": ""},
                {"passo": cenario_execucao["passo2"].id, "conforme": True, "valor": "-18.5"},
            ],
        },
        format="json",
    )
    assert resp_concluir.status_code == 200
    dados = resp_concluir.json()
    assert dados["estado"] == EstadoOrdem.CONCLUIDA
    assert dados["execucao"]["houve_paragem"] is True
    assert dados["execucao"]["minutos_paragem"] == 45
    assert dados["execucao"]["causa_avaria"] == "Fuga de gás"
    assert len(dados["execucao"]["respostas"]) == 2

    # Histórico do equipamento reflete os 45 minutos de paragem
    hist = cliente.get(reverse("equipamento-historico", kwargs={"pk": eq.id}))
    assert hist.status_code == 200
    assert hist.json()["total_paragem_minutos"] == 45


@pytest.mark.django_db
def test_upload_anexo_foto_por_tecnico_atribuido(cenario_execucao, tmp_path, settings):
    settings.MEDIA_ROOT = tmp_path
    cliente = APIClient()
    supervisor = cenario_execucao["supervisor"]
    tecnico = cenario_execucao["tecnico"]

    cliente.force_authenticate(user=supervisor)
    ordem_id = cliente.post(
        reverse("ordem-list"),
        {"equipamento": cenario_execucao["equipamento"].id, "descricao": "Troca de sensor"},
        format="json",
    ).json()["id"]
    cliente.post(
        reverse("ordem-atribuir", kwargs={"pk": ordem_id}),
        {"tecnico": tecnico.id},
        format="json",
    )

    cliente.force_authenticate(user=tecnico)
    ficheiro = SimpleUploadedFile("evidencia.jpg", b"conteudo-ficticio", content_type="image/jpeg")
    resp = cliente.post(
        reverse("ordem-anexos", kwargs={"pk": ordem_id}),
        {"ficheiro": ficheiro, "tipo": "foto"},
        format="multipart",
    )
    assert resp.status_code == 201
    assert "url" in resp.json()

    lista = cliente.get(reverse("ordem-anexos", kwargs={"pk": ordem_id}))
    assert lista.status_code == 200
    assert len(lista.json()) == 1


@pytest.mark.django_db
def test_seed_procedimentos_demo_idempotente():
    call_command("criar_procedimentos_demo")
    assert Procedimento.objects.count() == 3
    assert PassoProcedimento.objects.count() == 11

    call_command("criar_procedimentos_demo")
    assert Procedimento.objects.count() == 3
    assert PassoProcedimento.objects.count() == 11
