"""Dominio Marketplace: postulaciones y cotizaciones de trabajadores."""
from django.conf import settings
from django.db import models

from common.models import BaseModel


class Bid(BaseModel):
    """Postulacion de un trabajador a una solicitud, con su cotizacion."""

    STATUS_PENDING = "pending"
    STATUS_ACCEPTED = "accepted"
    STATUS_REJECTED = "rejected"
    STATUS_WITHDRAWN = "withdrawn"
    STATUS_CHOICES = [
        (STATUS_PENDING, "Pendiente"),
        (STATUS_ACCEPTED, "Aceptada"),
        (STATUS_REJECTED, "Rechazada"),
        (STATUS_WITHDRAWN, "Retirada"),
    ]

    request = models.ForeignKey(
        "requests.ServiceRequest",
        on_delete=models.CASCADE,
        related_name="bids",
        verbose_name="solicitud",
    )
    worker = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="bids",
        verbose_name="trabajador",
        limit_choices_to={"rol": "trabajador"},
    )
    price = models.DecimalField("precio", max_digits=10, decimal_places=2)
    offer_description = models.TextField("descripcion de la oferta")
    status = models.CharField(
        "estado", max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING, db_index=True
    )

    class Meta:
        db_table = "bid_bids"
        verbose_name = "postulacion"
        verbose_name_plural = "postulaciones"
        constraints = [
            models.UniqueConstraint(
                fields=["request", "worker"], name="bid_unique_request_worker"
            ),
        ]

    def __str__(self):
        return f"Bid {self.id} [{self.status}]"
