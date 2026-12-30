from django.contrib import admin

from .models import PassoProcedimento, Procedimento


class PassoProcedimentoInline(admin.TabularInline):
    model = PassoProcedimento
    extra = 1


@admin.register(Procedimento)
class ProcedimentoAdmin(admin.ModelAdmin):
    list_display = ("titulo", "tipo_equipamento", "versao", "ativo")
    list_filter = ("tipo_equipamento", "ativo")
    search_fields = ("titulo",)
    inlines = [PassoProcedimentoInline]
