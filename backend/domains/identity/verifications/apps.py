"""Configuracion de la app verifications."""
from django.apps import AppConfig


class VerificationsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "domains.identity.verifications"
    label = "verifications"
    verbose_name = "Identidad: verificacion de trabajadores (INE/RFC/foto)."
