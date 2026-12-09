"""Dominio Reputacion: calificaciones bilaterales 1-5 estrellas.

Cliente y trabajador deben calificarse mutuamente para cerrar un servicio.
Cada parte califica una sola vez por servicio.
"""
from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from common.models import BaseModel


class Rating(BaseModel):
    """Calificacion de una parte hacia la otra al cerrar un servicio."""

    service = models.ForeignKey(
        "services.Service",
        on_delete=models.CASCADE,
        related_name="ratings",
        verbose_name="servicio",
    )
    rater = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="ratings_given",
        verbose_name="calificador",
    )
    rated_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="ratings_received",
        verbose_name="calificado",
    )
    score = models.PositiveSmallIntegerField(
        "puntuacion",
        validators=[MinValueValidator(1), MaxValueValidator(5)],
    )
    comment = models.TextField("comentario", blank=True)

    class Meta:
        db_table = "rat_ratings"
        verbose_name = "calificacion"
        verbose_name_plural = "calificaciones"
        constraints = [
            models.UniqueConstraint(
                fields=["service", "rater"], name="rat_unique_service_rater"
            ),
            models.CheckConstraint(
                condition=models.Q(score__gte=1, score__lte=5),
                name="rat_score_between_1_and_5",
            ),
        ]

    def __str__(self):
        return f"Rating {self.score} de {self.rater_id} para {self.rated_user_id}"
