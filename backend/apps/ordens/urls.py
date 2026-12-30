from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import OrdemServicoViewSet

router = DefaultRouter()
router.register("ordens", OrdemServicoViewSet, basename="ordem")

urlpatterns = [
    path("", include(router.urls)),
]
