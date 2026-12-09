"""Configuracion de la app ratings."""
from django.apps import AppConfig


class RatingsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "domains.reputation.ratings"
    label = "ratings"
    verbose_name = "Reputacion: calificaciones bilaterales 1-5."
