"""Serializers del dominio Reputacion: calificaciones."""
from rest_framework import serializers

from .models import Rating


class RatingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Rating
        fields = (
            "id",
            "service",
            "rater",
            "rated_user",
            "score",
            "comment",
            "created_at",
        )
        read_only_fields = ("id", "rater", "created_at")

    def validate(self, attrs):
        request = self.context["request"]
        service = attrs["service"]
        rated_user = attrs["rated_user"]

        is_client = service.request.client_id == request.user.id
        is_worker = service.worker_id == request.user.id
        if not (is_client or is_worker):
            raise serializers.ValidationError(
                "Solo los participantes del servicio pueden calificar."
            )

        expected = service.worker if is_client else service.request.client
        if rated_user.id != expected.id:
            raise serializers.ValidationError(
                "Solo puedes calificar a la contraparte del servicio."
            )

        if service.status != "completed":
            raise serializers.ValidationError(
                "Solo se puede calificar un servicio completado."
            )

        if Rating.objects.filter(service=service, rater=request.user).exists():
            raise serializers.ValidationError(
                "Ya calificaste este servicio."
            )
        return attrs

    def create(self, validated_data):
        validated_data["rater"] = self.context["request"].user
        return super().create(validated_data)
