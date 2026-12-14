"""Pruebas del dominio Reputacion: calificaciones bilaterales 1-5."""
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from domains.catalog.categories.models import Category
from domains.identity.users.models import User
from domains.marketplace.requests.models import ServiceRequest
from domains.marketplace.services.models import Service

from .models import Rating


class RatingTests(APITestCase):
    def setUp(self):
        self.client_user = User.objects.create_user(
            email="cliente@example.com",
            password="ClaveSegura123!",
            rol="cliente",
            onboarding_completed_at=timezone.now(),
        )
        self.worker = User.objects.create_user(
            email="worker@example.com",
            password="ClaveSegura123!",
            rol="trabajador",
            onboarding_completed_at=timezone.now(),
        )
        self.outsider = User.objects.create_user(
            email="outsider@example.com",
            password="ClaveSegura123!",
            rol="cliente",
            onboarding_completed_at=timezone.now(),
        )
        self.category = Category.objects.create(name="Electricidad")
        self.request = ServiceRequest.objects.create(
            client=self.client_user,
            category=self.category,
            description="Instalacion",
            address="Calle 1",
            postal_code="03000",
            status="assigned",
        )
        self.service = Service.objects.create(
            request=self.request,
            worker=self.worker,
            status=Service.STATUS_COMPLETED,
        )

    def test_client_rates_worker(self):
        self.client.force_authenticate(self.client_user)
        response = self.client.post(
            "/api/v1/ratings/",
            {
                "service": str(self.service.id),
                "rated_user": str(self.worker.id),
                "score": 5,
                "comment": "Excelente",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Rating.objects.count(), 1)

    def test_duplicate_rating_rejected(self):
        Rating.objects.create(
            service=self.service,
            rater=self.client_user,
            rated_user=self.worker,
            score=4,
        )
        self.client.force_authenticate(self.client_user)
        response = self.client.post(
            "/api/v1/ratings/",
            {
                "service": str(self.service.id),
                "rated_user": str(self.worker.id),
                "score": 5,
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_score_out_of_range_rejected(self):
        self.client.force_authenticate(self.client_user)
        response = self.client.post(
            "/api/v1/ratings/",
            {
                "service": str(self.service.id),
                "rated_user": str(self.worker.id),
                "score": 6,
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_outsider_cannot_rate(self):
        self.client.force_authenticate(self.outsider)
        response = self.client.post(
            "/api/v1/ratings/",
            {
                "service": str(self.service.id),
                "rated_user": str(self.worker.id),
                "score": 5,
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
