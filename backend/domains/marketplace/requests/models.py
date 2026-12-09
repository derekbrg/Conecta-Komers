"""Dominio Marketplace: solicitudes de servicio creadas por clientes."""
from django.conf import settings
from django.db import models

from common.models import BaseModel


class ServiceRequest(BaseModel):
    """Solicitud publicada por un cliente para recibir postulaciones."""

    STATUS_PENDING = "pending"
    STATUS_ACTIVE = "active"
    STATUS_ASSIGNED = "assigned"
    STATUS_CANCELLED = "cancelled"
    STATUS_CHOICES = [
        (STATUS_PENDING, "Pendiente"),
        (STATUS_ACTIVE, "Activa"),
        (STATUS_ASSIGNED, "Asignada"),
        (STATUS_CANCELLED, "Cancelada"),
    ]

    client = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="service_requests",
        verbose_name="cliente",
        limit_choices_to={"rol": "cliente"},
    )
    category = models.ForeignKey(
        "categories.Category",
        on_delete=models.PROTECT,
        related_name="service_requests",
        verbose_name="categoria",
    )
    description = models.TextField("descripcion")
    address = models.CharField("direccion", max_length=255)
    postal_code = models.CharField("codigo postal", max_length=10, db_index=True)
    budget = models.DecimalField(
        "presupuesto", max_digits=10, decimal_places=2, null=True, blank=True
    )
    status = models.CharField(
        "estado", max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING, db_index=True
    )

    class Meta:
        db_table = "req_requests"
        verbose_name = "solicitud"
        verbose_name_plural = "solicitudes"
        indexes = [
            models.Index(fields=["category", "postal_code"], name="req_cat_cp_idx"),
            models.Index(fields=["status"], name="req_status_idx"),
        ]

    def __str__(self):
        return f"Solicitud {self.id} [{self.status}]"
