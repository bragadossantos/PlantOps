from django.core.validators import MinValueValidator
from django.db import models


class PlanoPreventivo(models.Model):
    """Plano de manutenção preventiva recorrente por intervalo de dias."""

    equipamento = models.ForeignKey(
        "equipamentos.Equipamento",
        on_delete=models.CASCADE,
        related_name="planos_preventivos",
        verbose_name="Equipamento",
    )
    procedimento = models.ForeignKey(
        "procedimentos.Procedimento",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="planos_preventivos",
        verbose_name="Procedimento",
    )
    titulo = models.CharField("Título", max_length=160)
    intervalo_dias = models.PositiveIntegerField(
        "Intervalo (dias)",
        validators=[MinValueValidator(1)],
    )
    proxima_data = models.DateField("Próxima data")
    ativo = models.BooleanField("Ativo", default=True)
    criado_em = models.DateTimeField("Criado em", auto_now_add=True)
    atualizado_em = models.DateTimeField("Atualizado em", auto_now=True)

    class Meta:
        db_table = "plano_preventivo"
        verbose_name = "Plano Preventivo"
        verbose_name_plural = "Planos Preventivos"
        ordering = ["proxima_data", "equipamento__codigo"]

    def __str__(self) -> str:
        return f"{self.equipamento.codigo} — {self.titulo} (a cada {self.intervalo_dias}d)"
