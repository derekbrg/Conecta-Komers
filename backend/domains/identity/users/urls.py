"""Rutas del dominio Identidad: auth y usuarios."""
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    CheckIdentifierView,
    GoogleLoginView,
    OnboardingView,
    PhoneOrEmailTokenObtainView,
    RegisterView,
    UserViewSet,
)

router = DefaultRouter()
router.register("users", UserViewSet, basename="user")

urlpatterns = [
    path("auth/check/", CheckIdentifierView.as_view(), name="auth-check"),
    path("auth/register/", RegisterView.as_view(), name="auth-register"),
    path("auth/google/", GoogleLoginView.as_view(), name="auth-google"),
    path(
        "auth/jwt/create/",
        PhoneOrEmailTokenObtainView.as_view(),
        name="token-obtain",
    ),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("users/me/onboarding/", OnboardingView.as_view(), name="onboarding"),
    path("", include(router.urls)),
]
