from django.contrib import admin

from .models import Area, Equipamento, Site


@admin.register(Site)
class SiteAdmin(admin.ModelAdmin):
    list_display = ("nome", "localizacao", "criado_em")
    search_fields = ("nome", "localizacao")


@admin.register(Area)
class AreaAdmin(admin.ModelAdmin):
    list_display = ("nome", "site", "descricao")
    list_filter = ("site",)
    search_fields = ("nome", "site__nome")


@admin.register(Equipamento)
class EquipamentoAdmin(admin.ModelAdmin):
    list_display = ("codigo", "nome", "tipo", "area", "criticidade", "estado")
    list_filter = ("criticidade", "estado", "tipo", "area__site", "area")
    search_fields = ("codigo", "nome", "fabricante", "modelo", "n_serie")
