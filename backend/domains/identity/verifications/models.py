"""Dominio Identidad: verificacion de trabajadores (INE, RFC, foto).

Los documentos son datos sensibles (LFPDPPP): el numero se almacena con
soporte para cifrado a nivel de columna en produccion y nunca debe
exponerse en logs.
"""
from common.models import BaseModel
from django.conf import settings
from django.db import models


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
    document_number = models.CharField(
        "numero de documento", max_length=64, blank=True
    )
    document_photo = models.FileField(
        "foto del documento", upload_to="verifications/", null=True, blank=True
    )
    document_front = models.ImageField(
        "anverso del documento",
        upload_to="verifications/private/%Y/%m/",
        null=True,
        blank=True,
    )
    document_back = models.ImageField(
        "reverso del documento",
        upload_to="verifications/private/%Y/%m/",
        null=True,
        blank=True,
    )
    selfie_image = models.ImageField(
        "selfie de verificacion",
        upload_to="verifications/private/%Y/%m/",
        null=True,
        blank=True,
    )
    capture_mode = models.CharField(
        "modo de captura",
        max_length=10,
        choices=[("live", "En vivo"), ("upload", "Archivo")],
        blank=True,
        default="",
    )
    liveness_passed = models.BooleanField("reto de vida superado", null=True, blank=True)
    consent_at = models.DateTimeField("consentimiento en", null=True, blank=True)
    consent_version = models.CharField("version del aviso", max_length=20, blank=True, default="")
    extracted_name_encrypted = models.TextField("nombre extraido (cifrado)", null=True, blank=True)
    curp_encrypted = models.TextField("CURP (cifrado)", null=True, blank=True)
    clave_elector_encrypted = models.TextField(
        "clave de elector (cifrada)", null=True, blank=True
    )
    cic_encrypted = models.TextField("CIC (cifrado)", null=True, blank=True)
    extracted_vigencia = models.CharField(
        "vigencia extraida", max_length=30, blank=True, default=""
    )
    document_hash = models.CharField(
        "hash del documento", max_length=64, blank=True, default="", db_index=True
    )
    ocr_confidence = models.FloatField("confianza OCR", null=True, blank=True)
    qr_read = models.BooleanField("QR/barras leido", default=False)
    face_match_score = models.FloatField(
        "puntaje coincidencia facial", null=True, blank=True
    )
    decided_at = models.DateTimeField("decidido en", null=True, blank=True)
    purge_at = models.DateTimeField("purga de imagenes en", null=True, blank=True, db_index=True)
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
