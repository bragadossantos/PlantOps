from django.contrib import admin

from .models import PlanoPreventivo


@admin.register(PlanoPreventivo)
class PlanoPreventivoAdmin(admin.ModelAdmin):
    list_display = ("equipamento", "titulo", "intervalo_dias", "proxima_data", "ativo")
    list_filter = ("ativo", "proxima_data")
    search_fields = ("titulo", "equipamento__codigo", "equipamento__nome")
