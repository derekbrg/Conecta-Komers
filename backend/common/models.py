"""Modelos base compartidos por todos los dominios.

Define la primaria UUID generada por aplicacion y los timestamps de
auditoria, segun las convenciones del proyecto (ver CONTEXT.MD).
"""
import uuid

from django.db import models


class BaseModel(models.Model):
    """Base abstracta: UUID como PK + marcas de tiempo."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
