"""Serializers del dominio Identidad: usuarios y registro."""
from common.permissions import is_admin
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.validators import UniqueValidator
from rest_framework_simplejwt.tokens import RefreshToken

from domains.identity.verifications.models import Verification

from .models import User
from .phone import normalize_mx_phone

REGISTERABLE_ROLES = {User.ROLE_CLIENTE, User.ROLE_TRABAJADOR}


class UserSerializer(serializers.ModelSerializer):
    profile_completion_percent = serializers.SerializerMethodField()
    profile_pending_items = serializers.SerializerMethodField()

    def _completion(self, user):
        items = {
            "onboarding": user.onboarding_completed_at is not None,
            "nombre": bool(
                (user.first_name or "").strip() and (user.last_name or "").strip()
            ),
            "telefono": bool(user.telefono),
        }
        if user.rol == User.ROLE_TRABAJADOR:
            verifications = Verification.objects.filter(worker=user)
            items["documento_enviado"] = verifications.exists()
            items["verificacion_aprobada"] = verifications.filter(
                status=Verification.STATUS_VERIFIED
            ).exists()
        pending = [key for key, done in items.items() if not done]
        percent = round((len(items) - len(pending)) / len(items) * 100)
        return percent, pending

    def get_profile_completion_percent(self, obj):
        return self._completion(obj)[0]

    def get_profile_pending_items(self, obj):
        return self._completion(obj)[1]

    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "telefono",
            "rol",
            "estado",
            "first_name",
            "last_name",
            "date_joined",
            "onboarding_completed_at",
            "profile_completion_percent",
            "profile_pending_items",
        )
        read_only_fields = ("id", "estado", "date_joined", "onboarding_completed_at")

    def validate_telefono(self, value):
        if value in (None, ""):
            return value
        try:
            canonical = normalize_mx_phone(value)
        except ValueError:
            raise serializers.ValidationError("telefono no valido")
        # La unicidad debe compararse sobre la forma canonica, no el texto crudo.
        qs = User.objects.filter(telefono=canonical)
        if self.instance is not None:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("telefono no valido")
        return canonical

    def get_read_only_fields(self):
        """El rol solo lo cambia un administrador (nunca via /users/me/)."""
        fields = list(self.Meta.read_only_fields)
        request = self.context.get("request")
        if request is not None and not is_admin(request.user):
            fields.append("rol")
        return tuple(fields)


GENERIC_CREDENTIALS_ERROR = "Credenciales inválidas."


class PhoneOrEmailTokenObtainPairSerializer(serializers.Serializer):
    """Login con email o telefono canonico + contrasena.

    `identifier` es el campo nuevo; `email` se acepta como alias para
    clientes anteriores. Cualquier fallo (identificador desconocido,
    contrasena incorrecta o cuenta inactiva) devuelve el mismo error
    generico, sin revelar la causa.
    """

    identifier = serializers.CharField(required=False, allow_blank=True)
    email = serializers.CharField(required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        identifier = (attrs.get("identifier") or attrs.get("email") or "").strip()
        password = attrs.get("password") or ""
        if not identifier or not password:
            raise AuthenticationFailed(GENERIC_CREDENTIALS_ERROR)

        user = None
        if "@" in identifier:
            user = (
                User.objects.filter(email__iexact=identifier)
                .order_by("date_joined")
                .first()
            )
        else:
            try:
                canonical = normalize_mx_phone(identifier)
            except ValueError:
                canonical = None
            if canonical:
                user = (
                    User.objects.filter(telefono=canonical)
                    .order_by("date_joined")
                    .first()
                )

        if user is not None:
            password_ok = user.check_password(password)
        else:
            # Igualar el tiempo de respuesta ante identificadores inexistentes.
            User().set_password(password)
            password_ok = False

        if (
            not password_ok
            or not user.is_active
            or user.estado != User.ESTADO_ACTIVO
        ):
            raise AuthenticationFailed(GENERIC_CREDENTIALS_ERROR)

        refresh = RefreshToken.for_user(user)
        return {"refresh": str(refresh), "access": str(refresh.access_token)}


class OnboardingSerializer(serializers.Serializer):
    """Datos del onboarding; admite guardado parcial por pasos.

    Sin `complete` (o con `complete=False`) solo persiste lo enviado.
    Con `complete=True` la vista exige el perfil completo para cerrar.
    """

    rol = serializers.ChoiceField(
        choices=[User.ROLE_CLIENTE, User.ROLE_TRABAJADOR],
        required=False,
    )
    first_name = serializers.CharField(max_length=150, required=False)
    last_name = serializers.CharField(max_length=150, required=False)
    telefono = serializers.CharField(max_length=20, required=False)
    complete = serializers.BooleanField(required=False, default=False)

    def validate_telefono(self, value):
        try:
            canonical = normalize_mx_phone(value)
        except ValueError:
            raise serializers.ValidationError("telefono no valido")
        request = self.context.get("request")
        qs = User.objects.filter(telefono=canonical)
        if request is not None and getattr(request, "user", None) is not None:
            qs = qs.exclude(pk=request.user.pk)
        if qs.exists():
            raise serializers.ValidationError("telefono no valido")
        return canonical


class GoogleLoginSerializer(serializers.Serializer):
    id_token = serializers.CharField()
    rol = serializers.ChoiceField(choices=User.ROLE_CHOICES, required=False)


class RegisterSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(
        validators=[
            UniqueValidator(
                queryset=User.objects.all(),
                message="Este correo ya esta registrado.",
            )
        ]
    )
    telefono = serializers.CharField(
        max_length=20,
        validators=[
            UniqueValidator(
                queryset=User.objects.all(),
                message="Este numero ya esta registrado.",
            )
        ],
    )
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ("email", "telefono", "password", "rol", "first_name", "last_name")
        extra_kwargs = {
            "telefono": {"required": True, "allow_null": False},
            "first_name": {"required": False},
            "last_name": {"required": False},
        }

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("Este correo ya esta registrado.")
        return value

    def validate_telefono(self, value):
        try:
            canonical = normalize_mx_phone(value)
        except ValueError:
            raise serializers.ValidationError("telefono no valido")
        if User.objects.filter(telefono=canonical).exists():
            raise serializers.ValidationError("Este numero ya esta registrado.")
        return canonical

    def validate_rol(self, value):
        if value not in REGISTERABLE_ROLES:
            raise serializers.ValidationError(
                "Solo se permite registrarse como cliente o trabajador."
            )
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user
