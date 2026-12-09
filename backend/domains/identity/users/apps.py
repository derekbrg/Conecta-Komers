"""Configuracion de la app users."""
from django.apps import AppConfig


class UsersConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "domains.identity.users"
    label = "users"
    verbose_name = "Identidad: usuarios, autenticacion y roles."
