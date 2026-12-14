"""Vistas del dominio Identidad: verificacion de trabajadores."""
from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from common.permissions import IsAdminRole, IsWorkerRole, is_admin

from .models import Verification
from .serializers import VerificationSerializer


class VerificationViewSet(viewsets.ModelViewSet):
    serializer_class = VerificationSerializer
    permission_classes = [IsAuthenticated]
    queryset = Verification.objects.all()

    def get_permissions(self):
        if self.action in ("create",):
            return [IsWorkerRole()]
        if self.action in ("approve", "reject"):
            return [IsAdminRole()]
        # list/retrieve: IsAuthenticated; get_queryset limita a las propias
        # cuando el usuario no es admin.
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        qs = Verification.objects.select_related("worker", "verified_by")
        if is_admin(user):
            return qs.order_by("-created_at")
        return qs.filter(worker=user).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(worker=self.request.user)

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        verification = self.get_object()
        verification.status = Verification.STATUS_VERIFIED
        verification.verified_by = request.user
        verification.verified_at = timezone.now()
        verification.rejection_reason = ""
        verification.save(
            update_fields=["status", "verified_by", "verified_at", "rejection_reason", "updated_at"]
        )
        return Response(self.get_serializer(verification).data)

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        verification = self.get_object()
        reason = request.data.get("reason", "")
        verification.status = Verification.STATUS_REJECTED
        verification.verified_by = request.user
        verification.verified_at = timezone.now()
        verification.rejection_reason = reason
        verification.save(
            update_fields=["status", "verified_by", "verified_at", "rejection_reason", "updated_at"]
        )
        return Response(self.get_serializer(verification).data)
