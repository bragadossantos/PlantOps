from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from apps.utilizadores.models import PerfilUtilizador, Utilizador

from .models import TRANSICOES_VALIDAS, EstadoOrdem, OrdemEstadoHistorico, OrdemServico


def _validar_transicao(ordem: OrdemServico, destino: str) -> None:
    permitidos = TRANSICOES_VALIDAS.get(ordem.estado, set())
    if destino not in permitidos:
        raise ValidationError(
            {"estado": f"Transição inválida de '{ordem.estado}' para '{destino}'."}
        )


def _registar_historico(
    ordem: OrdemServico,
    estado_anterior: str,
    estado_novo: str,
    autor: Utilizador,
    observacao: str = "",
) -> OrdemEstadoHistorico:
    return OrdemEstadoHistorico.objects.create(
        ordem=ordem,
        estado_anterior=estado_anterior,
        estado_novo=estado_novo,
        alterado_por=autor,
        observacao=observacao.strip(),
    )


@transaction.atomic
def registar_criacao_ordem(ordem: OrdemServico, autor: Utilizador) -> OrdemServico:
    _registar_historico(
        ordem=ordem,
        estado_anterior="",
        estado_novo=ordem.estado,
        autor=autor,
        observacao="Ordem criada.",
    )
    return ordem


@transaction.atomic
def atribuir_ordem(
    ordem: OrdemServico,
    tecnico: Utilizador,
    autor: Utilizador,
    observacao: str = "",
) -> OrdemServico:
    if tecnico.perfil != PerfilUtilizador.TECNICO:
        raise ValidationError({"tecnico": "A ordem só pode ser atribuída a um técnico."})

    _validar_transicao(ordem, EstadoOrdem.ATRIBUIDA)
    anterior = ordem.estado
    ordem.atribuida_a = tecnico
    ordem.estado = EstadoOrdem.ATRIBUIDA
    ordem.save(update_fields=["atribuida_a", "estado", "atualizada_em"])
    _registar_historico(ordem, anterior, ordem.estado, autor, observacao)
    return ordem


@transaction.atomic
def iniciar_ordem(
    ordem: OrdemServico,
    autor: Utilizador,
    observacao: str = "",
) -> OrdemServico:
    _validar_transicao(ordem, EstadoOrdem.EM_EXECUCAO)
    anterior = ordem.estado
    ordem.estado = EstadoOrdem.EM_EXECUCAO
    ordem.save(update_fields=["estado", "atualizada_em"])
    _registar_historico(ordem, anterior, ordem.estado, autor, observacao)
    return ordem


@transaction.atomic
def concluir_ordem(
    ordem: OrdemServico,
    autor: Utilizador,
    observacao: str = "",
) -> OrdemServico:
    _validar_transicao(ordem, EstadoOrdem.CONCLUIDA)
    anterior = ordem.estado
    ordem.estado = EstadoOrdem.CONCLUIDA
    ordem.concluida_em = timezone.now()
    ordem.save(update_fields=["estado", "concluida_em", "atualizada_em"])
    _registar_historico(ordem, anterior, ordem.estado, autor, observacao)
    return ordem


@transaction.atomic
def aprovar_ordem(
    ordem: OrdemServico,
    autor: Utilizador,
    observacao: str = "",
) -> OrdemServico:
    _validar_transicao(ordem, EstadoOrdem.APROVADA)
    anterior = ordem.estado
    ordem.estado = EstadoOrdem.APROVADA
    ordem.aprovada_em = timezone.now()
    ordem.save(update_fields=["estado", "aprovada_em", "atualizada_em"])
    _registar_historico(ordem, anterior, ordem.estado, autor, observacao)
    return ordem


@transaction.atomic
def cancelar_ordem(
    ordem: OrdemServico,
    autor: Utilizador,
    observacao: str = "",
) -> OrdemServico:
    _validar_transicao(ordem, EstadoOrdem.CANCELADA)
    anterior = ordem.estado
    ordem.estado = EstadoOrdem.CANCELADA
    ordem.save(update_fields=["estado", "atualizada_em"])
    _registar_historico(ordem, anterior, ordem.estado, autor, observacao)
    return ordem
