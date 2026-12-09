"""Pruebas del dominio Identidad: registro y autenticacion JWT."""
from rest_framework import status
from rest_framework.test import APITestCase

from .models import User


class RegistrationTests(APITestCase):
    def test_register_success(self):
        payload = {
            "email": "cliente1@example.com",
            "telefono": "5555555555",
            "password": "ClaveSegura123!",
            "rol": "cliente",
        }
        response = self.client.post("/api/v1/auth/register/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(email="cliente1@example.com").exists())

    def test_duplicate_email_rejected(self):
        User.objects.create_user(email="dup@example.com", password="ClaveSegura123!")
        payload = {
            "email": "dup@example.com",
            "telefono": "5555555556",
            "password": "ClaveSegura123!",
            "rol": "cliente",
        }
        response = self.client.post("/api/v1/auth/register/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_cannot_register_as_admin(self):
        payload = {
            "email": "fakeadmin@example.com",
            "password": "ClaveSegura123!",
            "rol": "admin",
        }
        response = self.client.post("/api/v1/auth/register/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_jwt_create_uses_email(self):
        User.objects.create_user(
            email="login@example.com", password="ClaveSegura123!"
        )
        response = self.client.post(
            "/api/v1/auth/jwt/create/",
            {"email": "login@example.com", "password": "ClaveSegura123!"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
