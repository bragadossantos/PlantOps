import uuid

from django.conf import settings
from django.db import models


class TipoOrdem(models.TextChoices):
    CORRETIVA = "corretiva", "Corretiva"
    PREVENTIVA = "preventiva", "Preventiva"


class PrioridadeOrdem(models.TextChoices):
    BAIXA = "baixa", "Baixa"
    MEDIA = "media", "Média"
    ALTA = "alta", "Alta"
    URGENTE = "urgente", "Urgente"


class EstadoOrdem(models.TextChoices):
    ABERTA = "aberta", "Aberta"
    ATRIBUIDA = "atribuida", "Atribuída"
    EM_EXECUCAO = "em_execucao", "Em execução"
    CONCLUIDA = "concluida", "Concluída"
    APROVADA = "aprovada", "Aprovada"
    CANCELADA = "cancelada", "Cancelada"


TRANSICOES_VALIDAS: dict[str, set[str]] = {
    EstadoOrdem.ABERTA: {EstadoOrdem.ATRIBUIDA, EstadoOrdem.CANCELADA},
    EstadoOrdem.ATRIBUIDA: {EstadoOrdem.EM_EXECUCAO, EstadoOrdem.CANCELADA},
    EstadoOrdem.EM_EXECUCAO: {EstadoOrdem.CONCLUIDA, EstadoOrdem.CANCELADA},
    EstadoOrdem.CONCLUIDA: {EstadoOrdem.APROVADA},
    EstadoOrdem.APROVADA: set(),
    EstadoOrdem.CANCELADA: set(),
}


class OrdemServico(models.Model):
    """Ordem de serviço de manutenção (ID UUID para suporte offline)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    equipamento = models.ForeignKey(
        "equipamentos.Equipamento",
        on_delete=models.PROTECT,
        related_name="ordens",
        verbose_name="Equipamento",
    )
    tipo = models.CharField(
        "Tipo",
        max_length=20,
        choices=TipoOrdem.choices,
        default=TipoOrdem.CORRETIVA,
    )
    prioridade = models.CharField(
        "Prioridade",
        max_length=20,
        choices=PrioridadeOrdem.choices,
        default=PrioridadeOrdem.MEDIA,
    )
    estado = models.CharField(
        "Estado",
        max_length=20,
        choices=EstadoOrdem.choices,
        default=EstadoOrdem.ABERTA,
    )
    descricao = models.TextField("Descrição")
    criada_por = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="ordens_criadas",
        verbose_name="Criada por",
    )
    atribuida_a = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="ordens_atribuidas",
        verbose_name="Atribuída a",
    )
    criada_em = models.DateTimeField("Criada em", auto_now_add=True)
    atualizada_em = models.DateTimeField("Atualizada em", auto_now=True)
    prazo = models.DateTimeField("Prazo", null=True, blank=True)
    concluida_em = models.DateTimeField("Concluída em", null=True, blank=True)
    aprovada_em = models.DateTimeField("Aprovada em", null=True, blank=True)

    class Meta:
        db_table = "ordem_servico"
        verbose_name = "Ordem de Serviço"
        verbose_name_plural = "Ordens de Serviço"
        ordering = ["-criada_em"]

    def __str__(self) -> str:
        return f"OS {str(self.id)[:8]} — {self.equipamento.codigo} ({self.get_estado_display()})"


class OrdemEstadoHistorico(models.Model):
    """Registo auditável de cada transição de estado de uma ordem."""

    ordem = models.ForeignKey(
        OrdemServico,
        on_delete=models.CASCADE,
        related_name="historico_estados",
        verbose_name="Ordem",
    )
    estado_anterior = models.CharField("Estado anterior", max_length=20, blank=True)
    estado_novo = models.CharField("Estado novo", max_length=20)
    alterado_por = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="transicoes_ordens",
        verbose_name="Alterado por",
    )
    alterado_em = models.DateTimeField("Alterado em", auto_now_add=True)
    observacao = models.CharField("Observação", max_length=255, blank=True)

    class Meta:
        db_table = "ordem_estado_historico"
        verbose_name = "Histórico de Estado da Ordem"
        verbose_name_plural = "Histórico de Estados das Ordens"
        ordering = ["alterado_em", "id"]

    def __str__(self) -> str:
        origem = self.estado_anterior or "(criação)"
        return f"{origem} → {self.estado_novo}"
