"""Serializers del dominio Identidad: usuarios y registro."""
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from common.permissions import is_admin

from .models import User

REGISTERABLE_ROLES = {User.ROLE_CLIENTE, User.ROLE_TRABAJADOR}


class UserSerializer(serializers.ModelSerializer):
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
        )
        read_only_fields = ("id", "estado", "date_joined")

    def get_read_only_fields(self):
        """El rol solo lo cambia un administrador (nunca via /users/me/)."""
        fields = list(self.Meta.read_only_fields)
        request = self.context.get("request")
        if request is not None and not is_admin(request.user):
            fields.append("rol")
        return tuple(fields)


class GoogleLoginSerializer(serializers.Serializer):
    id_token = serializers.CharField()
    rol = serializers.ChoiceField(choices=User.ROLE_CHOICES, required=False)


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ("email", "telefono", "password", "rol", "first_name", "last_name")
        extra_kwargs = {
            "telefono": {"required": False, "allow_null": True},
            "first_name": {"required": False},
            "last_name": {"required": False},
        }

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
