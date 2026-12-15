"""Vistas del dominio Identidad: verificacion de trabajadores."""
import mimetypes
from datetime import timedelta

from common.permissions import IsAdminRole, IsWorkerRole, is_admin
from django.core.files.storage import default_storage
from django.http import FileResponse, Http404
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Verification
from .pipeline import TechnicalRecaptureError, process_verification_images
from .security import encrypt_text, hash_identifier
from .serializers import VerificationSerializer

CONSENT_VERSION = "v1"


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

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated = serializer.validated_data
        consent_accepted = validated.pop("consent_accepted", False)
        document_type = validated.get("document_type")

        if document_type != Verification.DOCUMENT_INE:
            # Ruta legada (RFC): foto secuencial, numero solo como hash.
            raw_number = validated.get("document_number") or ""
            serializer.save(
                worker=request.user,
                document_number="",
                document_hash=hash_identifier(raw_number) if raw_number else "",
            )
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        if not consent_accepted:
            return Response(
                {"detail": "Se requiere consentimiento expreso para procesar tu INE."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        front = validated.get("document_front")
        back = validated.get("document_back")
        selfie = validated.get("selfie_image")
        if not front or not back or not selfie:
            return Response(
                {"detail": "Faltan capturas del anverso, reverso o selfie."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            result = process_verification_images(front, back, selfie)
        except TechnicalRecaptureError as exc:
            return Response(
                {
                    "detail": "Captura no procesable. Repitela con mejor nitidez y encuadre.",
                    "stage": exc.stage,
                },
                status=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )

        extracted = result.extracted
        hash_source = extracted.get("cic") or validated.get("document_number") or ""
        serializer.save(
            worker=request.user,
            document_number="",
            document_hash=hash_identifier(hash_source) if hash_source else "",
            capture_mode=validated.get("capture_mode") or "upload",
            liveness_passed=validated.get("liveness_passed"),
            consent_at=timezone.now(),
            consent_version=CONSENT_VERSION,
            extracted_name_encrypted=encrypt_text(extracted.get("name")),
            curp_encrypted=encrypt_text(extracted.get("curp")),
            clave_elector_encrypted=encrypt_text(extracted.get("clave_elector")),
            cic_encrypted=encrypt_text(extracted.get("cic")),
            extracted_vigencia=extracted.get("vigencia", ""),
            ocr_confidence=result.ocr_confidence,
            qr_read=result.qr_read,
            face_match_score=result.face_match_score,
        )
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def perform_create(self, serializer):
        serializer.save(worker=self.request.user)

    @action(detail=True, methods=["get"], url_path=r"images/(?P<kind>[a-z]+)")
    def image(self, request, pk=None, kind=None):
        # get_queryset ya limita a admin o titular: un ajeno recibe 404.
        verification = self.get_object()
        fields = {
            "front": "document_front",
            "back": "document_back",
            "selfie": "selfie_image",
            "legacy": "document_photo",
        }
        field_name = fields.get(kind)
        if field_name is None:
            raise Http404
        file_field = getattr(verification, field_name)
        if not file_field:
            raise Http404
        handle = default_storage.open(file_field.name, "rb")
        content_type = mimetypes.guess_type(file_field.name)[0] or "image/jpeg"
        return FileResponse(handle, content_type=content_type)

    def _resolve(self, verification, status_value, reason):
        now = timezone.now()
        verification.status = status_value
        verification.verified_by = self.request.user
        verification.verified_at = now
        verification.decided_at = now
        verification.purge_at = now + timedelta(days=90)
        verification.rejection_reason = reason
        verification.save(
            update_fields=[
                "status",
                "verified_by",
                "verified_at",
                "decided_at",
                "purge_at",
                "rejection_reason",
                "updated_at",
            ]
        )
        return Response(self.get_serializer(verification).data)

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        return self._resolve(self.get_object(), Verification.STATUS_VERIFIED, "")

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        reason = request.data.get("reason", "")
        return self._resolve(
            self.get_object(), Verification.STATUS_REJECTED, reason
        )
