"""Rutas del dominio Identidad: verificaciones."""
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import VerificationViewSet

router = DefaultRouter()
router.register("verifications", VerificationViewSet, basename="verification")

urlpatterns = [path("", include(router.urls))]
