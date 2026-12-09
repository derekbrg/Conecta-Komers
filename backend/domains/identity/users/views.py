"""Vistas del dominio Identidad: perfil, registro y login con Google."""
from django.conf import settings
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token
from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from common.permissions import IsAdminRole, is_admin

from .models import User
from .serializers import GoogleLoginSerializer, RegisterSerializer, UserSerializer


def tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {"access": str(refresh.access_token), "refresh": str(refresh)}


class RegisterView(APIView):
    """Registro publico de clientes y trabajadores."""

    permission_classes = [AllowAny]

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
                {"detail": "Se requiere id_token."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            claims = google_id_token.verify_oauth2_token(
                token, google_requests.Request(), client_id
            )
        except ValueError:
            return Response(
                {"detail": "id_token invalido."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        email = claims.get("email")
        if not email:
            return Response(
                {"detail": "El token no incluye email."},
                status=status.HTTP_400_BAD_REQUEST,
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
