"""Serializers del dominio Identidad: verificaciones."""
from rest_framework import serializers

from .models import Verification


class VerificationSerializer(serializers.ModelSerializer):
    worker_email = serializers.CharField(source="worker.email", read_only=True)

    class Meta:
        model = Verification
        fields = (
            "id",
            "worker",
            "worker_email",
            "document_type",
            "document_number",
            "document_photo",
            "status",
            "verified_by",
            "verified_at",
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
            "rejection_reason",
            "created_at",
        )
        extra_kwargs = {
            "document_number": {"write_only": True},
        }
