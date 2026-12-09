"""Vistas del dominio Marketplace: asignacion y ciclo de vida del servicio."""
from django.db import transaction
from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from common.permissions import IsClientRole, is_admin

from ..requests.models import ServiceRequest
from .models import Service
from .serializers import ServiceSerializer


class ServiceViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceSerializer
    permission_classes = [IsAuthenticated]
    queryset = Service.objects.all()

    def get_permissions(self):
        if self.action == "create":
            return [IsClientRole()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        qs = Service.objects.select_related("worker", "request", "request__client")
        if is_admin(user):
            pass
        elif user.rol == "trabajador":
            qs = qs.filter(worker=user)
        else:
            qs = qs.filter(request__client=user)
        return qs.order_by("-created_at")

    def perform_create(self, serializer):
        with transaction.atomic():
            service = serializer.save(status=Service.STATUS_ASSIGNED)
            ServiceRequest.objects.filter(pk=service.request_id).update(
                status=ServiceRequest.STATUS_ASSIGNED
            )

    @action(detail=True, methods=["post"])
    def complete(self, request, pk=None):
        service = self.get_object()
        if not (is_admin(request.user) or service.worker_id == request.user.id):
            return Response({"detail": "No autorizado."}, status=403)
        if service.status != Service.STATUS_ASSIGNED:
            return Response({"detail": "El servicio no esta asignado."}, status=400)
        service.status = Service.STATUS_COMPLETED
        service.completed_at = timezone.now()
        service.save(update_fields=["status", "completed_at", "updated_at"])
        return Response(self.get_serializer(service).data)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        service = self.get_object()
        if not (
            is_admin(request.user) or service.request.client_id == request.user.id
        ):
            return Response({"detail": "No autorizado."}, status=403)
        if service.status != Service.STATUS_ASSIGNED:
            return Response({"detail": "El servicio no esta asignado."}, status=400)
        service.status = Service.STATUS_CANCELLED
        service.cancelled_at = timezone.now()
        service.save(update_fields=["status", "cancelled_at", "updated_at"])
        return Response(self.get_serializer(service).data)
