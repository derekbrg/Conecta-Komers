"""Pruebas del dominio Marketplace: regla de un servicio activo por trabajador."""
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from domains.catalog.categories.models import Category
from domains.identity.users.models import User
from domains.marketplace.requests.models import ServiceRequest

from .models import Service


class ActiveServiceRuleTests(APITestCase):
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
        self.category = Category.objects.create(name="Plomeria")
        self.request_1 = ServiceRequest.objects.create(
            client=self.client_user,
            category=self.category,
            description="Fuga",
            address="Calle 1",
            postal_code="01000",
        )
        self.request_2 = ServiceRequest.objects.create(
            client=self.client_user,
            category=self.category,
            description="Llave",
            address="Calle 2",
            postal_code="01000",
        )

    def test_create_service_assigns_request(self):
        self.client.force_authenticate(self.client_user)
        response = self.client.post(
            "/api/v1/services/",
            {"request": str(self.request_1.id), "worker": str(self.worker.id)},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.request_1.refresh_from_db()
        self.assertEqual(self.request_1.status, "assigned")

    def test_second_active_service_rejected(self):
        Service.objects.create(
            request=self.request_1,
            worker=self.worker,
            status=Service.STATUS_ASSIGNED,
        )
        self.client.force_authenticate(self.client_user)
        response = self.client.post(
            "/api/v1/services/",
            {"request": str(self.request_2.id), "worker": str(self.worker.id)},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_worker_cannot_assign_services(self):
        self.client.force_authenticate(self.worker)
        response = self.client.post(
            "/api/v1/services/",
            {"request": str(self.request_1.id), "worker": str(self.worker.id)},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
