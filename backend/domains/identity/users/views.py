"""Vistas del dominio Identidad: perfil, registro y login con Google."""
import hashlib

from common.permissions import IsAdminRole, is_admin
from django.conf import settings
from django.utils import timezone
from drf_spectacular.utils import OpenApiResponse, extend_schema
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token
from rest_framework import serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User
from .phone import normalize_mx_phone
from .serializers import (
    GENERIC_CREDENTIALS_ERROR,
    GoogleLoginSerializer,
    OnboardingSerializer,
    PhoneOrEmailTokenObtainPairSerializer,
    RegisterSerializer,
    UserSerializer,
)


class AuthThrottle(ScopedRateThrottle):
    """Limita intentos de acceso por IP + identificador hasheado.

    Nunca se guarda el identificador en claro en la clave de cache.
    """

    def get_cache_key(self, request, view):
        raw = ""
        if hasattr(request, "data") and isinstance(request.data, dict):
            raw = str(
                request.data.get("identifier") or request.data.get("email") or ""
            ).strip()
        if not raw and hasattr(request, "query_params"):
            raw = str(
                request.query_params.get("identifier")
                or request.query_params.get("email")
                or request.query_params.get("telefono")
                or ""
            ).strip()
        ip = self.get_ident(request) or ""
        ident = hashlib.sha256(f"{ip}:{raw.lower()}".encode()).hexdigest()
        return self.cache_format % {"scope": self.scope, "ident": ident}


def tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {"access": str(refresh.access_token), "refresh": str(refresh)}


class CheckIdentifierView(APIView):
    """Chequeo de existencia para el registro (email o telefono).

    Permite avisar en el primer paso del registro si la cuenta ya
    existe, sin crear nada. Solo responde `exists` si/no: nunca
    devuelve datos del titular.
    """

    permission_classes = [AllowAny]
    throttle_classes = [AuthThrottle]
    throttle_scope = "auth_check"

    def get(self, request):
        identifier = (
            request.query_params.get("identifier")
            or request.query_params.get("email")
            or request.query_params.get("telefono")
            or ""
        ).strip()
        if not identifier:
            return Response(
                {"detail": "Falta identifier."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if "@" in identifier:
            exists = User.objects.filter(email__iexact=identifier).exists()
        else:
            try:
                canonical = normalize_mx_phone(identifier)
            except ValueError:
                exists = False
            else:
                exists = User.objects.filter(telefono=canonical).exists()
        return Response({"exists": exists})


class PhoneOrEmailTokenObtainView(APIView):
    """Login JWT aceptando email o telefono como identificador."""

    permission_classes = [AllowAny]
    throttle_classes = [AuthThrottle]
    throttle_scope = "auth_login"

    @extend_schema(
        request=PhoneOrEmailTokenObtainPairSerializer,
        responses={200: OpenApiResponse(description="Par de tokens JWT")},
    )
    def post(self, request):
        serializer = PhoneOrEmailTokenObtainPairSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data)


class RegisterView(APIView):
    """Registro publico de clientes y trabajadores."""

    permission_classes = [AllowAny]
    throttle_classes = [AuthThrottle]
    throttle_scope = "auth_register"

    @extend_schema(request=RegisterSerializer, responses={201: UserSerializer})
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            {"user": UserSerializer(user).data, "tokens": tokens_for_user(user)},
            status=status.HTTP_201_CREATED,
        )


class GoogleLoginView(APIView):
    """Login/registro con Google. Recibe un id_token de Google."""

    permission_classes = [AllowAny]
    throttle_classes = [AuthThrottle]
    throttle_scope = "auth_login"

    @extend_schema(
        request=GoogleLoginSerializer,
        responses={200: OpenApiResponse(description="Tokens JWT y perfil del usuario")},
    )
    def post(self, request):
        client_id = getattr(settings, "GOOGLE_OAUTH_CLIENT_ID", "")
        if not client_id:
            return Response(
                {"detail": "GOOGLE_OAUTH_CLIENT_ID no esta configurado."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        token = request.data.get("id_token")
        if not token:
            return Response(
                {"detail": GENERIC_CREDENTIALS_ERROR},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        try:
            claims = google_id_token.verify_oauth2_token(
                token, google_requests.Request(), client_id
            )
        except ValueError:
            return Response(
                {"detail": GENERIC_CREDENTIALS_ERROR},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        email = claims.get("email")
        if not email or claims.get("email_verified") is not True:
            return Response(
                {"detail": GENERIC_CREDENTIALS_ERROR},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        rol = request.data.get("rol", User.ROLE_CLIENTE)
        if rol not in (User.ROLE_CLIENTE, User.ROLE_TRABAJADOR):
            rol = User.ROLE_CLIENTE

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "rol": rol,
                "first_name": claims.get("given_name", ""),
                "last_name": claims.get("family_name", ""),
            },
        )
        return Response(
            {
                "created": created,
                "user": UserSerializer(user).data,
                "tokens": tokens_for_user(user),
            }
        )


class OnboardingView(APIView):
    """Finaliza el onboarding del usuario autenticado.

    Ruta explicita /users/me/onboarding/: una accion detail=False del
    ViewSet generaria /users/onboarding/, no la ruta acordada.
    """

    permission_classes = [IsAuthenticated]

    @extend_schema(
        request=OnboardingSerializer,
        responses={200: UserSerializer},
    )
    def post(self, request):
        user = request.user
        serializer = OnboardingSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        already_completed = user.onboarding_completed_at is not None
        update_fields = []

        # Guardado parcial: solo se persisten los campos enviados.
        for field in ("first_name", "last_name", "telefono"):
            if field in data:
                setattr(user, field, data[field])
                update_fields.append(field)
        if not already_completed and not is_admin(user) and data.get("rol"):
            user.rol = data["rol"]
            update_fields.append("rol")

        if data.get("complete") and not already_completed:
            errors = {}
            if not is_admin(user) and data.get("rol") is None and not user.rol:
                errors["rol"] = "Este campo es requerido."
            for field in ("first_name", "last_name", "telefono"):
                if not getattr(user, field):
                    errors[field] = "Este campo es requerido."
            if errors:
                raise serializers.ValidationError(errors)
            user.onboarding_completed_at = timezone.now()
            update_fields.append("onboarding_completed_at")

        user.save(update_fields=update_fields)
        return Response(
            UserSerializer(user, context={"request": request}).data
        )


class UserViewSet(viewsets.ModelViewSet):
    """Perfiles de usuario. El listado completo es solo para administradores."""

    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    queryset = User.objects.all()

    def get_queryset(self):
        user = self.request.user
        if is_admin(user):
            return User.objects.all().order_by("-date_joined")
        return User.objects.filter(id=user.id)

    def get_permissions(self):
        if self.action == "list":
            return [IsAdminRole()]
        return [IsAuthenticated()]

    @action(detail=False, methods=["get", "patch"], url_path="me")
    def me(self, request):
        if request.method == "GET":
            return Response(self.get_serializer(request.user).data)
        serializer = self.get_serializer(
            request.user, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
