"""Admin del dominio Marketplace: servicios."""
from django.contrib import admin

from .models import Service


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ("id", "request", "worker", "status", "assigned_at", "completed_at")
    list_filter = ("status",)
    search_fields = ("worker__email", "request__description")
    readonly_fields = ("created_at", "updated_at")
