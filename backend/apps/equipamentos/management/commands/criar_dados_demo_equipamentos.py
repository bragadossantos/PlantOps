from datetime import date

from django.core.management.base import BaseCommand

from apps.equipamentos.models import (
    Area,
    CriticidadeEquipamento,
    Equipamento,
    EstadoEquipamento,
    Site,
    TipoEquipamento,
)

EQUIPAMENTOS_DEMO = [
    # Câmaras Frigoríficas (12)
    *[
        (
            "Câmaras Frigoríficas",
            f"CF-{i:03d}",
            f"Câmara Frigorífica {i:02d}",
            TipoEquipamento.CAMARA_FRIGORIFICA,
            "FrigoTech",
            f"FT-{400 + i}",
            f"SN-CF-2024-{i:03d}",
            CriticidadeEquipamento.A if i <= 4 else CriticidadeEquipamento.B,
            EstadoEquipamento.EM_MANUTENCAO if i == 3 else EstadoEquipamento.OPERACIONAL,
            date(2022 + (i % 3), (i % 12) + 1, 10),
        )
        for i in range(1, 7)
    ],
    *[
        (
            "Câmaras Frigoríficas",
            f"EV-{i:03d}",
            f"Evaporador Câmara {i:02d}",
            TipoEquipamento.EVAPORADOR,
            "CoolAir",
            f"CA-EV{20 + i}",
            f"SN-EV-2024-{i:03d}",
            CriticidadeEquipamento.B,
            EstadoEquipamento.AVARIADO if i == 5 else EstadoEquipamento.OPERACIONAL,
            date(2023, (i % 12) + 1, 15),
        )
        for i in range(1, 7)
    ],
    # Sala de Máquinas (12)
    *[
        (
            "Sala de Máquinas",
            f"CP-{i:03d}",
            f"Compressor Parafuso {i:02d}",
            TipoEquipamento.COMPRESSOR,
            "BitzerDemo",
            f"BD-CSH{75 + i}",
            f"SN-CP-2023-{i:03d}",
            CriticidadeEquipamento.A,
            EstadoEquipamento.EM_MANUTENCAO if i == 2 else EstadoEquipamento.OPERACIONAL,
            date(2021 + (i % 3), (i % 12) + 1, 5),
        )
        for i in range(1, 7)
    ],
    *[
        (
            "Sala de Máquinas",
            f"CD-{i:03d}",
            f"Condensador Evaporativo {i:02d}",
            TipoEquipamento.CONDENSADOR,
            "ThermoFlow",
            f"TF-EC{100 + i}",
            f"SN-CD-2023-{i:03d}",
            CriticidadeEquipamento.B,
            EstadoEquipamento.OPERACIONAL,
            date(2022, (i % 12) + 1, 20),
        )
        for i in range(1, 7)
    ],
    # Energia de Reserva (8)
    *[
        (
            "Energia de Reserva",
            f"GE-{i:03d}",
            f"Gerador Diesel {i:02d}",
            TipoEquipamento.GERADOR,
            "PowerGenDemo",
            f"PG-{250 + i * 50}",
            f"SN-GE-2022-{i:03d}",
            CriticidadeEquipamento.A,
            EstadoEquipamento.OPERACIONAL,
            date(2021, (i % 12) + 1, 12),
        )
        for i in range(1, 5)
    ],
    *[
        (
            "Energia de Reserva",
            f"QE-{i:03d}",
            f"Quadro Elétrico Principal {i:02d}",
            TipoEquipamento.QUADRO_ELETRICO,
            "ElecPanel",
            f"EP-QGBT-{i}",
            f"SN-QE-2022-{i:03d}",
            CriticidadeEquipamento.A if i <= 2 else CriticidadeEquipamento.B,
            EstadoEquipamento.OPERACIONAL,
            date(2021, (i % 12) + 1, 18),
        )
        for i in range(1, 5)
    ],
    # Linha de Apoio e Bombagem (8)
    *[
        (
            "Bombagem e Apoio",
            f"BM-{i:03d}",
            f"Bomba de Glicol {i:02d}",
            TipoEquipamento.BOMBA,
            "HydroDemo",
            f"HD-BG{30 + i}",
            f"SN-BM-2024-{i:03d}",
            CriticidadeEquipamento.B if i <= 3 else CriticidadeEquipamento.C,
            EstadoEquipamento.INATIVO if i == 6 else EstadoEquipamento.OPERACIONAL,
            date(2023, (i % 12) + 1, 8),
        )
        for i in range(1, 7)
    ],
    (
        "Bombagem e Apoio",
        "OU-001",
        "Unidade de Desumidificação 01",
        TipoEquipamento.OUTRO,
        "AirControl",
        "AC-DH20",
        "SN-OU-2024-001",
        CriticidadeEquipamento.C,
        EstadoEquipamento.OPERACIONAL,
        date(2024, 2, 14),
    ),
    (
        "Bombagem e Apoio",
        "OU-002",
        "Chiller Auxiliar de Pré-Frio",
        TipoEquipamento.OUTRO,
        "AirControl",
        "AC-CH80",
        "SN-OU-2024-002",
        CriticidadeEquipamento.C,
        EstadoEquipamento.OPERACIONAL,
        date(2024, 5, 22),
    ),
]


class Command(BaseCommand):
    help = "Cria uma fábrica fictícia de demonstração com 4 áreas e 40 equipamentos."

    def handle(self, *args, **options):
        site, _ = Site.objects.get_or_create(
            nome="Unidade Frio Industrial (Demo)",
            defaults={"localizacao": "Zona Industrial — Dados Fictícios"},
        )

        descricoes_areas = {
            "Câmaras Frigoríficas": "Armazenamento refrigerado e congelação.",
            "Sala de Máquinas": "Central de compressores e condensadores.",
            "Energia de Reserva": "Grupos geradores e quadros de distribuição.",
            "Bombagem e Apoio": "Circuitos secundários de glicol e utilidades.",
        }

        areas = {}
        for nome_area, descricao in descricoes_areas.items():
            area, _ = Area.objects.get_or_create(
                site=site,
                nome=nome_area,
                defaults={"descricao": descricao},
            )
            areas[nome_area] = area

        criados = 0
        for (
            nome_area,
            codigo,
            nome,
            tipo,
            fabricante,
            modelo,
            n_serie,
            criticidade,
            estado,
            data_instalacao,
        ) in EQUIPAMENTOS_DEMO:
            _, criado = Equipamento.objects.get_or_create(
                codigo=codigo,
                defaults={
                    "area": areas[nome_area],
                    "nome": nome,
                    "tipo": tipo,
                    "fabricante": fabricante,
                    "modelo": modelo,
                    "n_serie": n_serie,
                    "criticidade": criticidade,
                    "estado": estado,
                    "data_instalacao": data_instalacao,
                    "observacoes": "Registo fictício criado pelo seed de demonstração.",
                },
            )
            if criado:
                criados += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed concluído: {len(EQUIPAMENTOS_DEMO)} equipamentos previstos "
                f"({criados} novos criados)."
            )
        )
