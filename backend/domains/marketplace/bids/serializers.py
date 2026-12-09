"""Serializers del dominio Marketplace: postulaciones."""
from rest_framework import serializers

from .models import Bid


class BidSerializer(serializers.ModelSerializer):
    worker_email = serializers.CharField(source="worker.email", read_only=True)

    class Meta:
        model = Bid
        fields = (
            "id",
            "request",
            "worker",
            "worker_email",
            "price",
            "offer_description",
            "status",
            "created_at",
        )
        read_only_fields = ("id", "worker", "worker_email", "status", "created_at")

    def validate_request(self, value):
        if value.status not in ("pending", "active"):
            raise serializers.ValidationError(
                "La solicitud no admite postulaciones en su estado actual."
            )
        return value

    def validate(self, attrs):
        request = self.context["request"]
        if Bid.objects.filter(
            request=attrs["request"], worker=request.user
        ).exists():
            raise serializers.ValidationError(
                "Ya existe una postulacion para esta solicitud."
            )
        return attrs
