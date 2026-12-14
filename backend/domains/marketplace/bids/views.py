"""Vistas del dominio Marketplace: postulaciones y aceptacion."""
from common.permissions import IsWorkerRole, OnboardingCompletePermission, is_admin
from django.db import transaction
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from domains.identity.verifications.models import Verification

from ..requests.models import ServiceRequest
from ..services.models import Service
from .models import Bid
from .serializers import BidSerializer


class BidViewSet(viewsets.ModelViewSet):
    serializer_class = BidSerializer
    permission_classes = [IsAuthenticated]
    queryset = Bid.objects.all()

    def get_permissions(self):
        if self.action in ("create",):
            return [IsWorkerRole(), OnboardingCompletePermission()]
        return [IsAuthenticated(), OnboardingCompletePermission()]

    def get_queryset(self):
        user = self.request.user
        qs = Bid.objects.select_related("worker", "request")
        if is_admin(user):
            pass
        elif user.rol == "trabajador":
            qs = qs.filter(worker=user)
        else:
            qs = qs.filter(request__client=user)

        if self.request.query_params.get("request"):
            qs = qs.filter(request_id=self.request.query_params["request"])
        return qs.order_by("-created_at")

    def perform_create(self, serializer):
        if not Verification.objects.filter(
            worker=self.request.user, status=Verification.STATUS_VERIFIED
        ).exists():
            raise PermissionDenied(
                "Completa tu verificacion de identidad para postularte."
            )
        if Service.objects.filter(
            worker=self.request.user, status=Service.STATUS_ASSIGNED
        ).exists():
            raise ValidationError(
                {"detail": "El trabajador ya tiene un servicio activo."}
            )
        serializer.save(worker=self.request.user)

    @action(detail=True, methods=["post"])
    def accept(self, request, pk=None):
        bid = self.get_object()
        service_request = bid.request

        if not (is_admin(request.user) or service_request.client_id == request.user.id):
            return Response({"detail": "No autorizado."}, status=403)
        if bid.status != Bid.STATUS_PENDING:
            return Response({"detail": "La postulacion no esta pendiente."}, status=400)
        if service_request.status not in ("pending", "active"):
            return Response(
                {"detail": "La solicitud ya no admite asignacion."}, status=400
            )
        if Service.objects.filter(
            worker=bid.worker, status=Service.STATUS_ASSIGNED
        ).exists():
            return Response(
                {"detail": "El trabajador ya tiene un servicio activo."}, status=409
            )

        with transaction.atomic():
            bid.status = Bid.STATUS_ACCEPTED
            bid.save(update_fields=["status", "updated_at"])

            Bid.objects.filter(
                request=service_request, status=Bid.STATUS_PENDING
            ).exclude(pk=bid.pk).update(status=Bid.STATUS_REJECTED)

            service_request.status = ServiceRequest.STATUS_ASSIGNED
            service_request.save(update_fields=["status", "updated_at"])

            service = Service.objects.create(
                request=service_request,
                worker=bid.worker,
                status=Service.STATUS_ASSIGNED,
            )

        return Response(
            {
                "bid": self.get_serializer(bid).data,
                "service_id": str(service.id),
            }
        )

    @action(detail=True, methods=["post"])
    def withdraw(self, request, pk=None):
        bid = self.get_object()
        if not (is_admin(request.user) or bid.worker_id == request.user.id):
            return Response({"detail": "No autorizado."}, status=403)
        if bid.status != Bid.STATUS_PENDING:
            return Response({"detail": "Solo se puede retirar una postulacion pendiente."}, status=400)
        bid.status = Bid.STATUS_WITHDRAWN
        bid.save(update_fields=["status", "updated_at"])
        return Response(self.get_serializer(bid).data)
