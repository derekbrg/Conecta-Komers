"""Serializers del dominio Identidad: verificaciones."""
from rest_framework import serializers

from .models import Verification
from .security import decrypt_text


def _can_see_extracted(serializer, obj) -> bool:
    request = serializer.context.get("request") if hasattr(serializer, "context") else None
    user = getattr(request, "user", None)
    if user is None or not user.is_authenticated:
        return False
    return bool(
        user.rol == "admin" or user.is_superuser or obj.worker_id == user.pk
    )


class VerificationSerializer(serializers.ModelSerializer):
    worker_email = serializers.CharField(source="worker.email", read_only=True)
    worker_name = serializers.SerializerMethodField()

    def get_worker_name(self, obj):
        return f"{obj.worker.first_name} {obj.worker.last_name}".strip()
    extracted_name = serializers.SerializerMethodField()
    extracted_curp = serializers.SerializerMethodField()
    extracted_clave_elector = serializers.SerializerMethodField()
    extracted_cic = serializers.SerializerMethodField()
    consent_accepted = serializers.BooleanField(write_only=True, required=False)

    def _decrypted(self, obj, field):
        if not _can_see_extracted(self, obj):
            return None
        return decrypt_text(getattr(obj, field))

    def get_extracted_name(self, obj):
        return self._decrypted(obj, "extracted_name_encrypted")

    def get_extracted_curp(self, obj):
        return self._decrypted(obj, "curp_encrypted")

    def get_extracted_clave_elector(self, obj):
        return self._decrypted(obj, "clave_elector_encrypted")

    def get_extracted_cic(self, obj):
        return self._decrypted(obj, "cic_encrypted")

    class Meta:
        model = Verification
        fields = (
            "id",
            "worker",
            "worker_email",
            "worker_name",
            "document_type",
            "document_number",
            "document_photo",
            "document_front",
            "document_back",
            "selfie_image",
            "capture_mode",
            "liveness_passed",
            "consent_accepted",
            "consent_at",
            "consent_version",
            "extracted_name",
            "extracted_curp",
            "extracted_clave_elector",
            "extracted_cic",
            "extracted_vigencia",
            "document_hash",
            "ocr_confidence",
            "qr_read",
            "face_match_score",
            "status",
            "verified_by",
            "verified_at",
            "decided_at",
            "purge_at",
            "rejection_reason",
            "created_at",
        )
        read_only_fields = (
            "id",
            "worker",
            "worker_email",
            "status",
            "verified_by",
            "verified_at",
            "decided_at",
            "purge_at",
            "rejection_reason",
            "created_at",
            "capture_mode",
            "liveness_passed",
            "consent_at",
            "consent_version",
            "document_hash",
            "ocr_confidence",
            "qr_read",
            "face_match_score",
            "extracted_vigencia",
        )
        # capture_mode y liveness_passed son escribibles al crear (los fija
        # el flujo de captura); el resto de campos de proceso son del servidor.
        read_only_fields = tuple(
            field for field in read_only_fields
            if field not in ("capture_mode", "liveness_passed")
        )
        extra_kwargs = {
            "document_number": {"write_only": True},
            "document_photo": {"write_only": True},
            "document_front": {"write_only": True},
            "document_back": {"write_only": True},
            "selfie_image": {"write_only": True},
        }
