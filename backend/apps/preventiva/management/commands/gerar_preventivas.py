from datetime import date

from django.core.management.base import BaseCommand

from apps.preventiva.servicos import gerar_ordens_preventivas


class Command(BaseCommand):
    help = "Gera ordens preventivas para planos ativos vencidos até à data informada."

    def add_arguments(self, parser):
        parser.add_argument(
            "--data",
            type=str,
            help="Data de referência no formato YYYY-MM-DD (por padrão, hoje).",
        )

    def handle(self, *args, **options):
        data_ref = date.fromisoformat(options["data"]) if options.get("data") else None
        ordens = gerar_ordens_preventivas(data_referencia=data_ref)
        self.stdout.write(self.style.SUCCESS(f"{len(ordens)} ordem(ns) preventiva(s) gerada(s)."))
