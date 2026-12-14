"""Dominio Identidad: modelo de usuario y manager.

El email es el identificador de autenticacion. El telefono es unico cuando
existe (nullable por LFPDPPP) y el rol define la capacidad del usuario.
"""
import uuid

from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    """Manager que usa email en lugar de username."""

    use_in_migrations = True

    def _create_user(self, email, password, **extra_fields):
        if not email:
            raise ValueError("El email es obligatorio.")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra_fields)

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        if extra_fields.get("is_staff") is not True:
            raise ValueError("El superusuario debe tener is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("El superusuario debe tener is_superuser=True.")
        return self._create_user(email, password, **extra_fields)


class User(AbstractUser):
    """Usuario de la plataforma (cliente, trabajador o administrador)."""

    ROLE_CLIENTE = "cliente"
    ROLE_TRABAJADOR = "trabajador"
    ROLE_ADMIN = "admin"
    ROLE_CHOICES = [
        (ROLE_CLIENTE, "Cliente"),
        (ROLE_TRABAJADOR, "Trabajador"),
        (ROLE_ADMIN, "Administrador"),
    ]

    ESTADO_ACTIVO = "activo"
    ESTADO_SUSPENDIDO = "suspendido"
    ESTADO_BAJA = "baja"
    ESTADO_CHOICES = [
        (ESTADO_ACTIVO, "Activo"),
        (ESTADO_SUSPENDIDO, "Suspendido"),
        (ESTADO_BAJA, "Baja"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    username = None  # la autenticacion se hace por email
    email = models.EmailField("email", unique=True)
    telefono = models.CharField(
        "telefono", max_length=20, unique=True, null=True, blank=True
    )
    rol = models.CharField(
        "rol", max_length=20, choices=ROLE_CHOICES, default=ROLE_CLIENTE
    )
    estado = models.CharField(
        "estado", max_length=20, choices=ESTADO_CHOICES, default=ESTADO_ACTIVO
    )
    onboarding_completed_at = models.DateTimeField(
        "onboarding completado en", null=True, blank=True
    )

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    class Meta:
        db_table = "usr_users"
        verbose_name = "usuario"
        verbose_name_plural = "usuarios"

    def __str__(self):
        return self.email
