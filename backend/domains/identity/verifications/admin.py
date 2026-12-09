"""Admin del dominio Identidad: verificaciones."""
from django.contrib import admin

from .models import Verification


@admin.register(Verification)
class VerificationAdmin(admin.ModelAdmin):
    list_display = ("worker", "document_type", "status", "verified_by", "created_at")
    list_filter = ("status", "document_type")
    search_fields = ("worker__email", "document_number")
    readonly_fields = ("verified_at", "created_at", "updated_at")
