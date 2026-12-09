"""Admin del dominio Marketplace: postulaciones."""
from django.contrib import admin

from .models import Bid


@admin.register(Bid)
class BidAdmin(admin.ModelAdmin):
    list_display = ("id", "request", "worker", "price", "status", "created_at")
    list_filter = ("status",)
    search_fields = ("worker__email", "request__description")
