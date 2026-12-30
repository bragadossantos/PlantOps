from rest_framework.permissions import BasePermission

from .models import PerfilUtilizador


def tem_perfil(utilizador, *perfis: str) -> bool:
    """Verifica se o utilizador autenticado possui um dos perfis indicados."""
    return bool(
        utilizador and utilizador.is_authenticated and getattr(utilizador, "perfil", None) in perfis
    )


class EAdministrador(BasePermission):
    """Permite acesso apenas a utilizadores com perfil de administrador."""

    def has_permission(self, request, view) -> bool:
        return tem_perfil(request.user, PerfilUtilizador.ADMIN)


class ESupervisorOuSuperior(BasePermission):
    """Permite acesso a supervisores e administradores."""

    def has_permission(self, request, view) -> bool:
        return tem_perfil(
            request.user,
            PerfilUtilizador.SUPERVISOR,
            PerfilUtilizador.ADMIN,
        )


class EGestorOuSupervisor(BasePermission):
    """Permite acesso a gestores, supervisores e administradores."""

    def has_permission(self, request, view) -> bool:
        return tem_perfil(
            request.user,
            PerfilUtilizador.GESTOR,
            PerfilUtilizador.SUPERVISOR,
            PerfilUtilizador.ADMIN,
        )


class ETecnico(BasePermission):
    """Permite acesso apenas a técnicos."""

    def has_permission(self, request, view) -> bool:
        return tem_perfil(request.user, PerfilUtilizador.TECNICO)
