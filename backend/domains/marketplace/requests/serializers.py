"""Serializers del dominio Marketplace: solicitudes."""
from rest_framework import serializers

from .models import ServiceRequest


class ServiceRequestSerializer(serializers.ModelSerializer):
    client_email = serializers.CharField(source="client.email", read_only=True)

    class Meta:
        model = ServiceRequest
        fields = (
            "id",
            "client",
            "client_email",
            "category",
            "description",
            "address",
            "postal_code",
            "budget",
            "status",
            "created_at",
        )
        read_only_fields = ("id", "client", "client_email", "status", "created_at")

    def validate_category(self, value):
        if not value.is_active:
            raise serializers.ValidationError("La categoria no esta activa.")
        return value
