"""Admin del dominio Marketplace: solicitudes."""
from django.contrib import admin

from .models import ServiceRequest


@admin.register(ServiceRequest)
class ServiceRequestAdmin(admin.ModelAdmin):
    list_display = ("id", "client", "category", "postal_code", "status", "created_at")
    list_filter = ("status", "category")
    search_fields = ("client__email", "postal_code", "description")
