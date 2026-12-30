from django.db import models


class TipoEquipamento(models.TextChoices):
    CAMARA_FRIGORIFICA = "camara_frigorifica", "Câmara frigorífica"
    COMPRESSOR = "compressor", "Compressor"
    EVAPORADOR = "evaporador", "Evaporador"
    CONDENSADOR = "condensador", "Condensador"
    GERADOR = "gerador", "Gerador"
    QUADRO_ELETRICO = "quadro_eletrico", "Quadro elétrico"
    BOMBA = "bomba", "Bomba"
    OUTRO = "outro", "Outro"


class CriticidadeEquipamento(models.TextChoices):
    A = "A", "Crítico (A)"
    B = "B", "Importante (B)"
    C = "C", "Standard (C)"


class EstadoEquipamento(models.TextChoices):
    OPERACIONAL = "operacional", "Operacional"
    EM_MANUTENCAO = "em_manutencao", "Em manutenção"
    AVARIADO = "avariado", "Avariado"
    INATIVO = "inativo", "Inativo"


class Site(models.Model):
    """Unidade industrial ou instalação física."""

    nome = models.CharField("Nome", max_length=150, unique=True)
    localizacao = models.CharField("Localização", max_length=200, blank=True)
    criado_em = models.DateTimeField("Criado em", auto_now_add=True)
    atualizado_em = models.DateTimeField("Atualizado em", auto_now=True)

    class Meta:
        db_table = "site"
        verbose_name = "Site"
        verbose_name_plural = "Sites"
        ordering = ["nome"]

    def __str__(self) -> str:
        return self.nome


class Area(models.Model):
    """Área operacional pertencente a um site."""

    site = models.ForeignKey(
        Site,
        on_delete=models.CASCADE,
        related_name="areas",
        verbose_name="Site",
    )
    nome = models.CharField("Nome", max_length=150)
    descricao = models.CharField("Descrição", max_length=255, blank=True)
    criado_em = models.DateTimeField("Criado em", auto_now_add=True)
    atualizado_em = models.DateTimeField("Atualizado em", auto_now=True)

    class Meta:
        db_table = "area"
        verbose_name = "Área"
        verbose_name_plural = "Áreas"
        ordering = ["site__nome", "nome"]
        constraints = [
            models.UniqueConstraint(
                fields=["site", "nome"],
                name="area_unica_por_site",
            )
        ]

    def __str__(self) -> str:
        return f"{self.site.nome} — {self.nome}"


class Equipamento(models.Model):
    """Ativo industrial monitorizado pelo PlantOps."""

    area = models.ForeignKey(
        Area,
        on_delete=models.PROTECT,
        related_name="equipamentos",
        verbose_name="Área",
    )
    codigo = models.CharField("Código", max_length=40, unique=True)
    nome = models.CharField("Nome", max_length=150)
    tipo = models.CharField(
        "Tipo",
        max_length=30,
        choices=TipoEquipamento.choices,
        default=TipoEquipamento.OUTRO,
    )
    fabricante = models.CharField("Fabricante", max_length=120, blank=True)
    modelo = models.CharField("Modelo", max_length=120, blank=True)
    n_serie = models.CharField("N.º de série", max_length=120, blank=True)
    criticidade = models.CharField(
        "Criticidade",
        max_length=1,
        choices=CriticidadeEquipamento.choices,
        default=CriticidadeEquipamento.B,
    )
    estado = models.CharField(
        "Estado",
        max_length=20,
        choices=EstadoEquipamento.choices,
        default=EstadoEquipamento.OPERACIONAL,
    )
    data_instalacao = models.DateField("Data de instalação", null=True, blank=True)
    observacoes = models.TextField("Observações", blank=True)
    criado_em = models.DateTimeField("Criado em", auto_now_add=True)
    atualizado_em = models.DateTimeField("Atualizado em", auto_now=True)

    class Meta:
        db_table = "equipamento"
        verbose_name = "Equipamento"
        verbose_name_plural = "Equipamentos"
        ordering = ["codigo"]

    def __str__(self) -> str:
        return f"{self.codigo} — {self.nome}"
