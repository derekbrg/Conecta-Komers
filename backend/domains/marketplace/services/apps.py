"""Configuracion de la app services."""
from django.apps import AppConfig


class ServicesConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "domains.marketplace.services"
    label = "services"
    verbose_name = "Marketplace: asignacion y ciclo de vida del servicio."
