from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import ObterTokenView, PerfilAtualView, UtilizadorViewSet

router = DefaultRouter()
router.register("utilizadores", UtilizadorViewSet, basename="utilizador")

urlpatterns = [
    path("auth/token/", ObterTokenView.as_view(), name="token_obter"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token_renovar"),
    path("auth/eu/", PerfilAtualView.as_view(), name="perfil_atual"),
    path("", include(router.urls)),
]
