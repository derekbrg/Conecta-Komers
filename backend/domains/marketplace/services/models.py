"""Dominio Marketplace: asignacion y ciclo de vida del servicio.

Regla de negocio critica: un trabajador solo puede tener un servicio
activo a la vez. Se refuerza con un indice unico parcial en PostgreSQL
y con validacion a nivel de modelo.
"""
from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

from common.models import BaseModel


class Service(BaseModel):
    """Servicio asignado a un trabajador a partir de una solicitud."""

    STATUS_ASSIGNED = "assigned"
    STATUS_COMPLETED = "completed"
    STATUS_CANCELLED = "cancelled"
    STATUS_CHOICES = [
        (STATUS_ASSIGNED, "Asignado"),
        (STATUS_COMPLETED, "Completado"),
        (STATUS_CANCELLED, "Cancelado"),
    ]

    request = models.OneToOneField(
        "requests.ServiceRequest",
        on_delete=models.CASCADE,
        related_name="service",
        verbose_name="solicitud",
    )
    worker = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="services",
        verbose_name="trabajador",
        limit_choices_to={"rol": "trabajador"},
    )
    status = models.CharField(
        "estado", max_length=20, choices=STATUS_CHOICES, default=STATUS_ASSIGNED, db_index=True
    )
    assigned_at = models.DateTimeField("asignado en", default=timezone.now)
    completed_at = models.DateTimeField("completado en", null=True, blank=True)
    cancelled_at = models.DateTimeField("cancelado en", null=True, blank=True)

    class Meta:
        db_table = "srv_services"
        verbose_name = "servicio"
        verbose_name_plural = "servicios"
        constraints = [
            models.UniqueConstraint(
                fields=["worker"],
                condition=models.Q(status="assigned"),
                name="srv_unique_active_service_per_worker",
            ),
        ]

    def clean(self):
        """Impide asignar un segundo servicio activo al mismo trabajador."""
        if self.status == self.STATUS_ASSIGNED and self.worker_id:
            activos = (
                Service.objects.filter(worker_id=self.worker_id, status=self.STATUS_ASSIGNED)
                .exclude(pk=self.pk)
            )
            if activos.exists():
                raise ValidationError(
                    "El trabajador ya tiene un servicio activo."
                )

    def __str__(self):
        return f"Servicio {self.id} [{self.status}]"
