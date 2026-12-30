from django.core.management.base import BaseCommand

from apps.utilizadores.models import PerfilUtilizador, Utilizador

UTILIZADORES_DEMO = [
    ("admin@plantops.local", "Ana Ferreira", PerfilUtilizador.ADMIN, "PlantOps123!"),
    ("gestor@plantops.local", "Carlos Mendes", PerfilUtilizador.GESTOR, "PlantOps123!"),
    ("supervisor@plantops.local", "Marta Silva", PerfilUtilizador.SUPERVISOR, "PlantOps123!"),
    ("tecnico@plantops.local", "João Costa", PerfilUtilizador.TECNICO, "PlantOps123!"),
]


class Command(BaseCommand):
    help = "Cria 4 utilizadores fictícios de demonstração (um por perfil)."

    def handle(self, *args, **options):
        for email, nome, perfil, senha in UTILIZADORES_DEMO:
            utilizador, criado = Utilizador.objects.get_or_create(
                email=email,
                defaults={
                    "nome": nome,
                    "perfil": perfil,
                    "is_staff": perfil == PerfilUtilizador.ADMIN,
                    "is_superuser": perfil == PerfilUtilizador.ADMIN,
                },
            )
            if criado:
                utilizador.set_password(senha)
                utilizador.save(update_fields=["password"])
                self.stdout.write(self.style.SUCCESS(f"Criado: {email} ({perfil})"))
            else:
                self.stdout.write(f"Já existente: {email}")
