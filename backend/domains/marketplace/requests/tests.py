"""Pruebas del dominio Marketplace: solicitudes y filtrado."""
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from domains.catalog.categories.models import Category
from domains.identity.users.models import User
from domains.marketplace.services.models import Service

from .models import ServiceRequest


class ServiceRequestTests(APITestCase):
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

    def _assigned_request(self, worker):
        request_obj = ServiceRequest.objects.create(
            client=self.client_user,
            category=self.category,
            description="Trabajo asignado",
            address="Calle 9",
            postal_code="04000",
            status=ServiceRequest.STATUS_ASSIGNED,
        )
        Service.objects.create(request=request_obj, worker=worker)
        return request_obj

    def test_worker_sees_participating_assigned_request(self):
        assigned = self._assigned_request(self.worker)
        self.client.force_authenticate(self.worker)

        listing = self.client.get("/api/v1/requests/")
        ids = [item["id"] for item in listing.data["results"]]
        self.assertIn(str(assigned.id), ids)

        detail = self.client.get(f"/api/v1/requests/{assigned.id}/")
        self.assertEqual(detail.status_code, status.HTTP_200_OK)

    def test_worker_cannot_see_others_assigned_request(self):
        assigned = self._assigned_request(self.worker)
        other = User.objects.create_user(
            email="ajeno@example.com",
            password="ClaveSegura123!",
            rol="trabajador",
            onboarding_completed_at=timezone.now(),
        )
        self.client.force_authenticate(other)

        listing = self.client.get("/api/v1/requests/")
        ids = [item["id"] for item in listing.data["results"]]
        self.assertNotIn(str(assigned.id), ids)

        detail = self.client.get(f"/api/v1/requests/{assigned.id}/")
        self.assertEqual(detail.status_code, status.HTTP_404_NOT_FOUND)

    def test_pending_client_cannot_create_request(self):
        pending = User.objects.create_user(
            email="pendiente@example.com",
            password="ClaveSegura123!",
            rol="cliente",
        )
        self.client.force_authenticate(pending)
        response = self.client.post(
            "/api/v1/requests/",
            {
                "category": str(self.category.id),
                "description": "Bloqueada",
                "address": "Calle 1",
                "postal_code": "04000",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertIn("onboarding", str(response.data).lower())
        self.assertEqual(ServiceRequest.objects.count(), 0)

    def test_client_only_sees_own_requests(self):
        mine = ServiceRequest.objects.create(
            client=self.client_user,
            category=self.category,
            description="Mia",
            address="Calle 1",
            postal_code="04000",
        )
        other_client = User.objects.create_user(
            email="otrocliente@example.com",
            password="ClaveSegura123!",
            rol="cliente",
            onboarding_completed_at=timezone.now(),
        )
        theirs = ServiceRequest.objects.create(
            client=other_client,
            category=self.category,
            description="Ajena",
            address="Calle 2",
            postal_code="04000",
        )
        self.client.force_authenticate(self.client_user)
        listing = self.client.get("/api/v1/requests/")
        ids = [item["id"] for item in listing.data["results"]]
        self.assertIn(str(mine.id), ids)
        self.assertNotIn(str(theirs.id), ids)
