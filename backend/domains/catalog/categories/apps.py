"""Configuracion de la app categories."""
from django.apps import AppConfig


class CategoriesConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "domains.catalog.categories"
    label = "categories"
    verbose_name = "Catalogo: categorias de oficio dinamicas."
