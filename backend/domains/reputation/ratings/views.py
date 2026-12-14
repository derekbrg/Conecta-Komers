"""Vistas del dominio Reputacion: calificaciones."""
from common.permissions import OnboardingCompletePermission, is_admin
from django.db.models import Q
from rest_framework import mixins, viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Rating
from .serializers import RatingSerializer


class RatingViewSet(
    mixins.CreateModelMixin, mixins.ListModelMixin, viewsets.GenericViewSet
):
    serializer_class = RatingSerializer
    permission_classes = [IsAuthenticated, OnboardingCompletePermission]
    queryset = Rating.objects.all()

    def get_queryset(self):
        user = self.request.user
        qs = Rating.objects.select_related("rater", "rated_user", "service")
        if is_admin(user):
            return qs.order_by("-created_at")
        return qs.filter(Q(rater=user) | Q(rated_user=user)).order_by("-created_at")
