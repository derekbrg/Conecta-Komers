"""Vistas del dominio Marketplace: solicitudes."""
from datetime import timedelta

from common.permissions import IsClientRole, OnboardingCompletePermission, is_admin
from django.db.models import F, Q
from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import ServiceRequest
from .serializers import ServiceRequestSerializer

CANCEL_LIMIT_PER_HOUR = 10


class ServiceRequestViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceRequestSerializer
    permission_classes = [IsAuthenticated]
    queryset = ServiceRequest.objects.all()

    def get_permissions(self):
        if self.action == "create":
            return [IsClientRole(), OnboardingCompletePermission()]
        return [IsAuthenticated(), OnboardingCompletePermission()]

    def get_queryset(self):
        user = self.request.user
        qs = ServiceRequest.objects.select_related("client", "category")
        if is_admin(user):
            pass
        elif user.rol == "cliente":
            qs = qs.filter(client=user)
        else:  # trabajador: disponibles + en las que participo (cualquier estado)
            qs = qs.filter(
                Q(status__in=["pending", "active"])
                | Q(bids__worker=user)
                | Q(service__worker=user)
            ).distinct()

        params = self.request.query_params
        if params.get("category"):
            qs = qs.filter(category_id=params["category"])
        if params.get("postal_code"):
            qs = qs.filter(postal_code=params["postal_code"])
        if params.get("status"):
            qs = qs.filter(status=params["status"])
        if params.get("search"):
            term = params["search"]
            qs = qs.filter(
                Q(description__icontains=term)
                | Q(address__icontains=term)
                | Q(client_email__icontains=term)
            )

        ordering = params.get("ordering", "-created_at")
        if ordering == "created_at":
            return qs.order_by("created_at")
        if ordering == "-budget":
            return qs.order_by(F("budget").desc(nulls_last=True), "-created_at")
        if ordering == "budget":
            return qs.order_by(F("budget").asc(nulls_last=True), "-created_at")
        return qs.order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(client=self.request.user)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        service_request = self.get_object()
        if not (is_admin(request.user) or service_request.client_id == request.user.id):
            return Response({"detail": "No autorizado."}, status=403)
        if service_request.status not in (
            ServiceRequest.STATUS_PENDING,
            ServiceRequest.STATUS_ACTIVE,
        ):
            return Response(
                {"detail": "Solo se pueden cancelar solicitudes pendientes o activas."},
                status=400,
            )

        since = timezone.now() - timedelta(hours=1)
        recent = ServiceRequest.objects.filter(
            client=request.user,
            status=ServiceRequest.STATUS_CANCELLED,
            updated_at__gte=since,
        ).count()
        if recent >= CANCEL_LIMIT_PER_HOUR:
            return Response(
                {"detail": "Limite de cancelaciones por hora alcanzado."}, status=429
            )

        service_request.status = ServiceRequest.STATUS_CANCELLED
        service_request.save(update_fields=["status", "updated_at"])
        return Response(self.get_serializer(service_request).data)
