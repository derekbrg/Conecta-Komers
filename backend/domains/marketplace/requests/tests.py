"""Pruebas del dominio Marketplace: solicitudes y filtrado."""
from rest_framework import status
from rest_framework.test import APITestCase

from domains.catalog.categories.models import Category
from domains.identity.users.models import User

from .models import ServiceRequest


class ServiceRequestTests(APITestCase):
    def setUp(self):
        self.client_user = User.objects.create_user(
            email="cliente@example.com", password="ClaveSegura123!", rol="cliente"
        )
        self.worker = User.objects.create_user(
            email="worker@example.com", password="ClaveSegura123!", rol="trabajador"
        )
        self.category = Category.objects.create(name="Carpinteria")

    def test_client_creates_request(self):
        self.client.force_authenticate(self.client_user)
        response = self.client.post(
            "/api/v1/requests/",
            {
                "category": str(self.category.id),
                "description": "Mueble",
                "address": "Calle 1",
                "postal_code": "04000",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ServiceRequest.objects.count(), 1)

    def test_worker_cannot_create_request(self):
        self.client.force_authenticate(self.worker)
        response = self.client.post(
            "/api/v1/requests/",
            {
                "category": str(self.category.id),
                "description": "Mueble",
                "address": "Calle 1",
                "postal_code": "04000",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_filter_by_postal_code(self):
        ServiceRequest.objects.create(
            client=self.client_user,
            category=self.category,
            description="A",
            address="Calle 1",
            postal_code="04000",
        )
        ServiceRequest.objects.create(
            client=self.client_user,
            category=self.category,
            description="B",
            address="Calle 2",
            postal_code="05000",
        )
        self.client.force_authenticate(self.worker)
        response = self.client.get("/api/v1/requests/?postal_code=04000")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)

    def test_client_cancels_request(self):
        request_obj = ServiceRequest.objects.create(
            client=self.client_user,
            category=self.category,
            description="A",
            address="Calle 1",
            postal_code="04000",
        )
        self.client.force_authenticate(self.client_user)
        response = self.client.post(f"/api/v1/requests/{request_obj.id}/cancel/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        request_obj.refresh_from_db()
        self.assertEqual(request_obj.status, ServiceRequest.STATUS_CANCELLED)
