from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class PerfilUtilizador(models.TextChoices):
    TECNICO = "tecnico", "Técnico"
    SUPERVISOR = "supervisor", "Supervisor"
    GESTOR = "gestor", "Gestor"
    ADMIN = "admin", "Administrador"


class UtilizadorManager(BaseUserManager):
    """Gestor personalizado para criação de utilizadores com email."""

    def create_user(
        self,
        email: str,
        nome: str,
        password: str | None = None,
        perfil: str = PerfilUtilizador.TECNICO,
        **campos_extra,
    ):
        if not email:
            raise ValueError("O email é obrigatório.")
        if not nome:
            raise ValueError("O nome é obrigatório.")

        email_normalizado = self.normalize_email(email).lower()
        utilizador = self.model(
            email=email_normalizado,
            nome=nome,
            perfil=perfil,
            **campos_extra,
        )
        utilizador.set_password(password)
        utilizador.save(using=self._db)
        return utilizador

    def create_superuser(
        self,
        email: str,
        nome: str = "Administrador",
        password: str | None = None,
        **campos_extra,
    ):
        campos_extra.setdefault("is_staff", True)
        campos_extra.setdefault("is_superuser", True)
        campos_extra.setdefault("perfil", PerfilUtilizador.ADMIN)

        if campos_extra.get("is_staff") is not True:
            raise ValueError("Superutilizador tem de ter is_staff=True.")
        if campos_extra.get("is_superuser") is not True:
            raise ValueError("Superutilizador tem de ter is_superuser=True.")

        return self.create_user(email=email, nome=nome, password=password, **campos_extra)


class Utilizador(AbstractBaseUser, PermissionsMixin):
    """Modelo de utilizador do PlantOps autenticado por email."""

    email = models.EmailField("Email", unique=True)
    nome = models.CharField("Nome", max_length=150)
    perfil = models.CharField(
        "Perfil",
        max_length=20,
        choices=PerfilUtilizador.choices,
        default=PerfilUtilizador.TECNICO,
    )
    area = models.ForeignKey(
        "equipamentos.Area",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="utilizadores",
        verbose_name="Área",
    )
    is_active = models.BooleanField("Ativo", default=True)
    is_staff = models.BooleanField("Acesso ao admin", default=False)
    criado_em = models.DateTimeField("Criado em", auto_now_add=True)
    atualizado_em = models.DateTimeField("Atualizado em", auto_now=True)

    objects = UtilizadorManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["nome"]

    class Meta:
        db_table = "utilizador"
        verbose_name = "Utilizador"
        verbose_name_plural = "Utilizadores"
        ordering = ["nome", "email"]

    def __str__(self) -> str:
        return f"{self.nome} ({self.get_perfil_display()})"
