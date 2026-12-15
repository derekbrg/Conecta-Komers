"""Purga imagenes de verificaciones decididas vencidas (90 dias).

Conserva estado, fechas, revisor, puntajes y hashes. Nunca toca
registros pendientes (sin decision). Idempotente.
"""
from django.core.management.base import BaseCommand
from django.utils import timezone

from domains.identity.verifications.models import Verification

IMAGE_FIELDS = (
    "document_front",
    "document_back",
    "selfie_image",
    "document_photo",
)


class Command(BaseCommand):
    help = "Elimina imagenes de verificaciones decididas cuya purga vencio."

    def handle(self, *args, **options):
        now = timezone.now()
        expired = Verification.objects.filter(
            decided_at__isnull=False, purge_at__isnull=False, purge_at__lte=now
        )
        purged = 0
        for verification in expired.iterator():
            for field_name in IMAGE_FIELDS:
                file_field = getattr(verification, field_name)
                if file_field:
                    file_field.delete(save=False)
            Verification.objects.filter(pk=verification.pk).update(
                document_front=None,
                document_back=None,
                selfie_image=None,
                document_photo=None,
            )
            purged += 1
        self.stdout.write(
            self.style.SUCCESS(f"Purga completada: {purged} verificaciones.")
        )
