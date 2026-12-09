"""Dominio Catalogo: categorias de oficio dinamicas.

El administrador crea y desactiva categorias sin tocar codigo.
"""
from django.db import models

from common.models import BaseModel


class Category(BaseModel):
    """Categoria de oficio (plomeria, albanileria, etc.)."""

    name = models.CharField("nombre", max_length=120, unique=True)
    description = models.TextField("descripcion", blank=True)
    is_active = models.BooleanField("activa", default=True)

    class Meta:
        db_table = "cat_categories"
        verbose_name = "categoria"
        verbose_name_plural = "categorias"
        ordering = ["name"]

    def __str__(self):
        return self.name
