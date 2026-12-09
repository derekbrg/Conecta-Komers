"""Serializers del dominio Marketplace: servicios."""
from rest_framework import serializers

from .models import Service


class ServiceSerializer(serializers.ModelSerializer):
    worker_email = serializers.CharField(source="worker.email", read_only=True)
    client_email = serializers.CharField(source="request.client.email", read_only=True)

    class Meta:
        model = Service
        fields = (
            "id",
            "request",
            "worker",
            "worker_email",
            "client_email",
            "status",
            "assigned_at",
            "completed_at",
            "cancelled_at",
            "created_at",
        )
        read_only_fields = (
            "id",
            "status",
            "assigned_at",
            "completed_at",
            "cancelled_at",
            "created_at",
        )

    def validate_request(self, value):
        if value.status not in ("pending", "active"):
            raise serializers.ValidationError(
                "La solicitud no admite asignacion en su estado actual."
            )
        return value

    def validate_worker(self, value):
        if getattr(value, "rol", None) != "trabajador":
            raise serializers.ValidationError("El usuario debe ser un trabajador.")
        if Service.objects.filter(worker=value, status=Service.STATUS_ASSIGNED).exists():
            raise serializers.ValidationError(
                "El trabajador ya tiene un servicio activo."
            )
        return value
