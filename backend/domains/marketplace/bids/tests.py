"""Pruebas del dominio Marketplace: postulaciones y aceptacion."""
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from domains.catalog.categories.models import Category
from domains.identity.users.models import User
from domains.identity.verifications.models import Verification
from domains.marketplace.requests.models import ServiceRequest
from domains.marketplace.services.models import Service

from .models import Bid


class BidFlowTests(APITestCase):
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
        self.other_worker = User.objects.create_user(
            email="worker2@example.com",
            password="ClaveSegura123!",
            rol="trabajador",
            onboarding_completed_at=timezone.now(),
        )
        Verification.objects.create(
            worker=self.worker,
            document_type="ine",
            document_number="X123",
            status=Verification.STATUS_VERIFIED,
        )
        self.category = Category.objects.create(name="Albanileria")
        self.request = ServiceRequest.objects.create(
            client=self.client_user,
            category=self.category,
            description="Muro",
            address="Calle 1",
            postal_code="02000",
        )

    def test_worker_creates_bid(self):
        self.client.force_authenticate(self.worker)
        response = self.client.post(
            "/api/v1/bids/",
            {
                "request": str(self.request.id),
                "price": "1500.00",
                "offer_description": "Incluye material",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Bid.objects.count(), 1)

    def test_pending_worker_cannot_bid(self):
        pending = User.objects.create_user(
            email="pendiente@example.com",
            password="ClaveSegura123!",
            rol="trabajador",
        )
        self.client.force_authenticate(pending)
        response = self.client.post(
            "/api/v1/bids/",
            {
                "request": str(self.request.id),
                "price": "1000.00",
                "offer_description": "x",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertIn("onboarding", str(response.data).lower())
        self.assertEqual(Bid.objects.count(), 0)

    def test_unverified_worker_cannot_bid(self):
        self.client.force_authenticate(self.other_worker)
        response = self.client.post(
            "/api/v1/bids/",
            {
                "request": str(self.request.id),
                "price": "1000.00",
                "offer_description": "Sin verificar",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertIn("verificacion", str(response.data).lower())
        self.assertEqual(Bid.objects.count(), 0)

    def test_client_cannot_bid(self):
        self.client.force_authenticate(self.client_user)
        response = self.client.post(
            "/api/v1/bids/",
            {
                "request": str(self.request.id),
                "price": "1500.00",
                "offer_description": "x",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_accept_creates_service_and_rejects_others(self):
        accepted = Bid.objects.create(
            request=self.request,
            worker=self.worker,
            price="1500.00",
            offer_description="A",
        )
        Bid.objects.create(
            request=self.request,
            worker=self.other_worker,
            price="1600.00",
            offer_description="B",
        )
        self.client.force_authenticate(self.client_user)
        response = self.client.post(f"/api/v1/bids/{accepted.id}/accept/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(Service.objects.filter(request=self.request).exists())
        self.assertEqual(
            Bid.objects.filter(request=self.request, status=Bid.STATUS_PENDING).count(),
            0,
        )

    def test_worker_with_active_service_cannot_bid(self):
        Service.objects.create(
            request=self.request, worker=self.worker, status=Service.STATUS_ASSIGNED
        )
        other_request = ServiceRequest.objects.create(
            client=self.client_user,
            category=self.category,
            description="Otro",
            address="Calle 2",
            postal_code="02000",
        )
        self.client.force_authenticate(self.worker)
        response = self.client.post(
            "/api/v1/bids/",
            {
                "request": str(other_request.id),
                "price": "1000.00",
                "offer_description": "x",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_duplicate_bid_rejected(self):
        Bid.objects.create(
            request=self.request,
            worker=self.worker,
            price="1500.00",
            offer_description="A",
        )
        self.client.force_authenticate(self.worker)
        response = self.client.post(
            "/api/v1/bids/",
            {
                "request": str(self.request.id),
                "price": "1400.00",
                "offer_description": "B",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
