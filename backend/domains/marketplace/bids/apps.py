"""Configuracion de la app bids."""
from django.apps import AppConfig


class BidsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "domains.marketplace.bids"
    label = "bids"
    verbose_name = "Marketplace: postulaciones y cotizaciones."
