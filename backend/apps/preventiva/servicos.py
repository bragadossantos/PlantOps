from datetime import date, datetime, time, timedelta

from django.db import transaction
from django.utils import timezone

from apps.ordens.models import OrdemServico, PrioridadeOrdem, TipoOrdem
from apps.ordens.servicos import registar_criacao_ordem
from apps.utilizadores.models import PerfilUtilizador, Utilizador

from .models import PlanoPreventivo


def _obter_autor_padrao(autor: Utilizador | None) -> Utilizador:
    if autor is not None:
        return autor
    utilizador = (
        Utilizador.objects.filter(perfil=PerfilUtilizador.ADMIN, is_active=True).first()
        or Utilizador.objects.filter(is_active=True).first()
    )
    if utilizador is None:
        raise ValueError("Não existe nenhum utilizador ativo para registar as ordens preventivas.")
    return utilizador


@transaction.atomic
def gerar_ordens_preventivas(
    data_referencia: date | None = None,
    autor: Utilizador | None = None,
) -> list[OrdemServico]:
    """Gera ordens preventivas para planos ativos vencidos até data_referencia."""
    referencia = data_referencia or timezone.localdate()
    planos = (
        PlanoPreventivo.objects.select_for_update()
        .select_related("equipamento")
        .filter(ativo=True, proxima_data__lte=referencia)
        .order_by("proxima_data", "id")
    )
    if not planos:
        return []

    responsavel = _obter_autor_padrao(autor)
    ordens_criadas: list[OrdemServico] = []

    for plano in planos:
        prazo_dt = timezone.make_aware(
            datetime.combine(plano.proxima_data, time(hour=17, minute=0))
        )
        ordem = OrdemServico.objects.create(
            equipamento=plano.equipamento,
            plano=plano,
            tipo=TipoOrdem.PREVENTIVA,
            prioridade=PrioridadeOrdem.MEDIA,
            descricao=f"Manutenção preventiva: {plano.titulo}",
            criada_por=responsavel,
            prazo=prazo_dt,
        )
        registar_criacao_ordem(ordem, autor=responsavel)
        ordens_criadas.append(ordem)

        plano.proxima_data = plano.proxima_data + timedelta(days=plano.intervalo_dias)
        plano.save(update_fields=["proxima_data", "atualizado_em"])

    return ordens_criadas
