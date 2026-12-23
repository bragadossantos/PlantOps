import pytest
from django.urls import reverse
from rest_framework.test import APIClient


@pytest.mark.django_db
def test_endpoint_saude_retorna_ok():
    cliente = APIClient()
    resposta = cliente.get(reverse("saude"))

    assert resposta.status_code == 200
    assert resposta.json() == {"estado": "ok", "servico": "plantops-api"}
