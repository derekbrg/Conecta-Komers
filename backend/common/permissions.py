"""Permisos reutilizables basados en el rol del usuario."""
from rest_framework.permissions import SAFE_METHODS, BasePermission

ADMIN_ROLE = "admin"


def is_admin(user) -> bool:
    return bool(user and user.is_authenticated and (user.rol == ADMIN_ROLE or user.is_superuser))


class IsAdminRole(BasePermission):
    """Solo administradores."""

    def has_permission(self, request, view):
        return is_admin(request.user)


class IsAdminOrReadOnly(BasePermission):
    """Lectura para autenticados; escritura solo para administradores."""

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.method in SAFE_METHODS:
            return True
        return is_admin(request.user)


class IsClientRole(BasePermission):
    """Solo clientes (o administradores)."""

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        return request.user.rol == "cliente" or is_admin(request.user)


class IsWorkerRole(BasePermission):
    """Solo trabajadores (o administradores)."""

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        return request.user.rol == "trabajador" or is_admin(request.user)
