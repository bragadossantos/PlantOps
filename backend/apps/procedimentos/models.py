from django.db import models

from apps.equipamentos.models import TipoEquipamento


class TipoRespostaPasso(models.TextChoices):
    OK = "ok", "Conforme / Não conforme"
    VALOR = "valor", "Valor medido"
    FOTO = "foto", "Foto"


class Procedimento(models.Model):
    """Checklist padrão associada a um tipo de equipamento."""

    tipo_equipamento = models.CharField(
        "Tipo de equipamento",
        max_length=30,
        choices=TipoEquipamento.choices,
    )
    titulo = models.CharField("Título", max_length=160)
    versao = models.PositiveIntegerField("Versão", default=1)
    ativo = models.BooleanField("Ativo", default=True)
    criado_em = models.DateTimeField("Criado em", auto_now_add=True)
    atualizado_em = models.DateTimeField("Atualizado em", auto_now=True)

    class Meta:
        db_table = "procedimento"
        verbose_name = "Procedimento"
        verbose_name_plural = "Procedimentos"
        ordering = ["tipo_equipamento", "-versao", "titulo"]

    def __str__(self) -> str:
        return f"{self.titulo} (v{self.versao})"


class PassoProcedimento(models.Model):
    """Item individual de verificação de um procedimento."""

    procedimento = models.ForeignKey(
        Procedimento,
        on_delete=models.CASCADE,
        related_name="passos",
        verbose_name="Procedimento",
    )
    ordem = models.PositiveIntegerField("Ordem")
    descricao = models.CharField("Descrição", max_length=255)
    tipo_resposta = models.CharField(
        "Tipo de resposta",
        max_length=10,
        choices=TipoRespostaPasso.choices,
        default=TipoRespostaPasso.OK,
    )

    class Meta:
        db_table = "passo_procedimento"
        verbose_name = "Passo do Procedimento"
        verbose_name_plural = "Passos do Procedimento"
        ordering = ["ordem", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["procedimento", "ordem"],
                name="passo_ordem_unica_por_procedimento",
            )
        ]

    def __str__(self) -> str:
        return f"{self.ordem}. {self.descricao}"
