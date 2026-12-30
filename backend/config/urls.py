"""Rotas principais da API PlantOps."""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/", include("apps.nucleo.urls")),
    path("api/", include("apps.utilizadores.urls")),
    path("api/", include("apps.equipamentos.urls")),
    path("api/", include("apps.procedimentos.urls")),
    path("api/", include("apps.preventiva.urls")),
    path("api/", include("apps.ordens.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
