"""Dominio Identidad: verificacion de trabajadores (INE, RFC, foto).

Los documentos son datos sensibles (LFPDPPP): el numero se almacena con
soporte para cifrado a nivel de columna en produccion y nunca debe
exponerse en logs.
"""
from django.conf import settings
from django.db import models

from common.models import BaseModel


class Verification(BaseModel):
    """Solicitud de verificacion de identidad de un trabajador."""

    DOCUMENT_INE = "ine"
    DOCUMENT_RFC = "rfc"
    DOCUMENT_CHOICES = [
        (DOCUMENT_INE, "INE"),
        (DOCUMENT_RFC, "RFC"),
    ]

    STATUS_PENDING = "pending"
    STATUS_VERIFIED = "verified"
    STATUS_REJECTED = "rejected"
    STATUS_CHOICES = [
        (STATUS_PENDING, "Pendiente"),
        (STATUS_VERIFIED, "Verificado"),
        (STATUS_REJECTED, "Rechazado"),
    ]

    worker = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="verifications",
        verbose_name="trabajador",
        limit_choices_to={"rol": "trabajador"},
    )
    document_type = models.CharField(
        "tipo de documento", max_length=10, choices=DOCUMENT_CHOICES
    )
    document_number = models.CharField("numero de documento", max_length=64)
    document_photo = models.FileField(
        "foto del documento", upload_to="verifications/", null=True, blank=True
    )
    status = models.CharField(
        "estado", max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING
    )
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="verifications_reviewed",
        verbose_name="verificado por",
    )
    verified_at = models.DateTimeField("verificado en", null=True, blank=True)
    rejection_reason = models.TextField("motivo de rechazo", blank=True)

    class Meta:
        db_table = "ver_verifications"
        verbose_name = "verificacion"
        verbose_name_plural = "verificaciones"
        indexes = [
            models.Index(fields=["worker", "status"], name="ver_worker_status_idx"),
        ]

    def __str__(self):
        return f"{self.worker_id} - {self.document_type} - {self.status}"
