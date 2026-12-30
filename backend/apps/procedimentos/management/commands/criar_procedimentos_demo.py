from django.core.management.base import BaseCommand

from apps.equipamentos.models import TipoEquipamento
from apps.procedimentos.models import PassoProcedimento, Procedimento, TipoRespostaPasso

PROCEDIMENTOS_DEMO = [
    (
        TipoEquipamento.CAMARA_FRIGORIFICA,
        "Inspeção padrão de câmara frigorífica",
        [
            (1, "Verificar vedação e borrachas das portas", TipoRespostaPasso.OK),
            (2, "Registar temperatura interna (°C)", TipoRespostaPasso.VALOR),
            (3, "Confirmar ausência de gelo excessivo no evaporador", TipoRespostaPasso.OK),
            (4, "Tirar foto do controlador de temperatura", TipoRespostaPasso.FOTO),
        ],
    ),
    (
        TipoEquipamento.COMPRESSOR,
        "Checklist de manutenção de compressor",
        [
            (1, "Verificar nível e aspeto do óleo", TipoRespostaPasso.OK),
            (2, "Medir pressão de sucção (bar)", TipoRespostaPasso.VALOR),
            (3, "Medir corrente elétrica (A)", TipoRespostaPasso.VALOR),
            (4, "Inspecionar ruídos e vibrações anormais", TipoRespostaPasso.OK),
        ],
    ),
    (
        TipoEquipamento.GERADOR,
        "Verificação operacional de gerador diesel",
        [
            (1, "Verificar nível de combustível e óleo", TipoRespostaPasso.OK),
            (2, "Testar tensão da bateria (V)", TipoRespostaPasso.VALOR),
            (3, "Executar arranque em vazio durante 5 minutos", TipoRespostaPasso.OK),
        ],
    ),
]


class Command(BaseCommand):
    help = "Cria procedimentos padrão fictícios para os principais tipos de equipamento."

    def handle(self, *args, **options):
        criados = 0
        for tipo, titulo, passos in PROCEDIMENTOS_DEMO:
            proc, criado = Procedimento.objects.get_or_create(
                tipo_equipamento=tipo,
                titulo=titulo,
                versao=1,
                defaults={"ativo": True},
            )
            if criado:
                criados += 1
            for ordem, descricao, tipo_resposta in passos:
                PassoProcedimento.objects.get_or_create(
                    procedimento=proc,
                    ordem=ordem,
                    defaults={
                        "descricao": descricao,
                        "tipo_resposta": tipo_resposta,
                    },
                )

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed de procedimentos concluído ({criados} novos procedimentos criados)."
            )
        )
