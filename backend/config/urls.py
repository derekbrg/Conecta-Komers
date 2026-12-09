"""Rutas raiz de Conecta Komers.

La API vive bajo /api/v1/. La documentacion OpenAPI se expone en
/api/v1/docs/ (Swagger) y el esquema en /api/v1/schema/.
"""
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

api_v1_patterns = [
    path("", include("domains.identity.users.urls")),
    path("", include("domains.identity.verifications.urls")),
    path("", include("domains.catalog.categories.urls")),
    path("", include("domains.marketplace.requests.urls")),
    path("", include("domains.marketplace.bids.urls")),
    path("", include("domains.marketplace.services.urls")),
    path("", include("domains.reputation.ratings.urls")),
]

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/v1/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),
    path("api/v1/", include(api_v1_patterns)),
]
