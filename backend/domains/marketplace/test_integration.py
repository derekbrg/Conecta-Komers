"""Prueba de integracion del flujo completo de Conecta Komers.

registro -> login -> crear solicitud -> postular -> aceptar ->
completar servicio -> calificacion bilateral.
"""
from rest_framework import status
from rest_framework.test import APITestCase

from domains.catalog.categories.models import Category
from domains.identity.users.models import User
from domains.reputation.ratings.models import Rating


class FullFlowIntegrationTests(APITestCase):
    def test_full_marketplace_flow(self):
        # 1. Registro de cliente y trabajador
        client_register = self.client.post(
            "/api/v1/auth/register/",
            {
                "email": "cliente@flow.com",
                "telefono": "5511111111",
                "password": "ClaveSegura123!",
                "rol": "cliente",
            },
            format="json",
        )
        self.assertEqual(client_register.status_code, status.HTTP_201_CREATED)

        worker_register = self.client.post(
            "/api/v1/auth/register/",
            {
                "email": "worker@flow.com",
                "telefono": "5522222222",
                "password": "ClaveSegura123!",
                "rol": "trabajador",
            },
            format="json",
        )
        self.assertEqual(worker_register.status_code, status.HTTP_201_CREATED)

        client_user = User.objects.get(email="cliente@flow.com")
        worker_user = User.objects.get(email="worker@flow.com")
        category = Category.objects.create(name="Plomeria Flow")

        # 2. Login JWT del cliente
        login = self.client.post(
            "/api/v1/auth/jwt/create/",
            {"email": "cliente@flow.com", "password": "ClaveSegura123!"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        self.assertIn("access", login.data)

        # 3. Cliente crea solicitud
        self.client.force_authenticate(client_user)
        create_request = self.client.post(
            "/api/v1/requests/",
            {
                "category": str(category.id),
                "description": "Fuga de agua",
                "address": "Calle 1",
                "postal_code": "06000",
            },
            format="json",
        )
        self.assertEqual(create_request.status_code, status.HTTP_201_CREATED)
        request_id = create_request.data["id"]

        # 4. Trabajador postula
        self.client.force_authenticate(worker_user)
        create_bid = self.client.post(
            "/api/v1/bids/",
            {
                "request": request_id,
                "price": "1200.00",
                "offer_description": "Incluye material",
            },
            format="json",
        )
        self.assertEqual(create_bid.status_code, status.HTTP_201_CREATED)
        bid_id = create_bid.data["id"]

        # 5. Cliente acepta -> se crea servicio
        self.client.force_authenticate(client_user)
        accept = self.client.post(f"/api/v1/bids/{bid_id}/accept/")
        self.assertEqual(accept.status_code, status.HTTP_200_OK)
        service_id = accept.data["service_id"]

        # 6. Trabajador completa el servicio
        self.client.force_authenticate(worker_user)
        complete = self.client.post(f"/api/v1/services/{service_id}/complete/")
        self.assertEqual(complete.status_code, status.HTTP_200_OK)

        # 7. Calificacion bilateral
        self.client.force_authenticate(client_user)
        client_rating = self.client.post(
            "/api/v1/ratings/",
            {
                "service": service_id,
                "rated_user": str(worker_user.id),
                "score": 5,
            },
            format="json",
        )
        self.assertEqual(client_rating.status_code, status.HTTP_201_CREATED)

        self.client.force_authenticate(worker_user)
        worker_rating = self.client.post(
            "/api/v1/ratings/",
            {
                "service": service_id,
                "rated_user": str(client_user.id),
                "score": 4,
            },
            format="json",
        )
        self.assertEqual(worker_rating.status_code, status.HTTP_201_CREATED)

        self.assertEqual(Rating.objects.filter(service_id=service_id).count(), 2)
