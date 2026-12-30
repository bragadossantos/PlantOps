from django.contrib import admin

from .models import OrdemEstadoHistorico, OrdemServico


class OrdemEstadoHistoricoInline(admin.TabularInline):
    model = OrdemEstadoHistorico
    extra = 0
    readonly_fields = (
        "estado_anterior",
        "estado_novo",
        "alterado_por",
        "alterado_em",
        "observacao",
    )


@admin.register(OrdemServico)
class OrdemServicoAdmin(admin.ModelAdmin):
    list_display = ("id", "equipamento", "tipo", "prioridade", "estado", "atribuida_a", "criada_em")
    list_filter = ("estado", "tipo", "prioridade")
    search_fields = ("descricao", "equipamento__codigo", "equipamento__nome")
    inlines = [OrdemEstadoHistoricoInline]
