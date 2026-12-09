"""Rutas del dominio Marketplace: postulaciones."""
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import BidViewSet

router = DefaultRouter()
router.register("bids", BidViewSet, basename="bid")

urlpatterns = [path("", include(router.urls))]
