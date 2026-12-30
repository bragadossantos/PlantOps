from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ProcedimentoViewSet

router = DefaultRouter()
router.register("procedimentos", ProcedimentoViewSet, basename="procedimento")

urlpatterns = [
    path("", include(router.urls)),
]
