"""Admin del dominio Reputacion: calificaciones."""
from django.contrib import admin

from .models import Rating


@admin.register(Rating)
class RatingAdmin(admin.ModelAdmin):
    list_display = ("id", "service", "rater", "rated_user", "score", "created_at")
    list_filter = ("score",)
    search_fields = ("rater__email", "rated_user__email")
