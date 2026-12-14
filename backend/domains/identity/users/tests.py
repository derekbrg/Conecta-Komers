"""Pruebas del dominio Identidad: registro y autenticacion JWT."""
from unittest.mock import patch

from django.core.cache import cache
from django.test import SimpleTestCase, override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from .models import User
from .phone import normalize_mx_phone


class PhoneNormalizationTests(SimpleTestCase):
    def test_variants_normalize_to_same_canonical(self):
        canonical = "+525555555555"
        for variant in [
            "5555555555",
            "+52 55 5555 5555",
            "52-55-5555-5555",
            "(55) 5555.5555",
            "05555555555",
        ]:
            self.assertEqual(normalize_mx_phone(variant), canonical)

    def test_invalid_numbers_rejected(self):
        for invalid in ["", "12345", "+1 555 555 5555", "0123456789", None]:
            with self.assertRaises(ValueError):
                normalize_mx_phone(invalid)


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

    def test_password_stored_hashed_and_never_exposed(self):
        payload = {
            "email": "hash@example.com",
            "telefono": "5555555580",
            "password": "ClaveSegura123!",
            "rol": "cliente",
        }
        response = self.client.post("/api/v1/auth/register/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        user = User.objects.get(email="hash@example.com")
        self.assertNotEqual(user.password, "ClaveSegura123!")
        self.assertTrue(user.password.startswith("pbkdf2_sha256$"))
        self.assertTrue(user.check_password("ClaveSegura123!"))
        self.assertNotIn("password", response.data["user"])
        self.assertNotIn("ClaveSegura123!", str(response.data))

        self.client.force_authenticate(user=user)
        me = self.client.get("/api/v1/users/me/")
        self.assertEqual(me.status_code, status.HTTP_200_OK)
        self.assertNotIn("password", me.data)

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
        self.assertIn("ya esta registrado", response.data["email"][0])

    def test_register_password_character_policy_rejected(self):
        payload = {
            "email": "debil@example.com",
            "telefono": "5555555590",
            "password": "abc123",
            "rol": "cliente",
        }
        response = self.client.post("/api/v1/auth/register/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        messages = " ".join(response.data["password"])
        self.assertIn("mayuscula", messages)
        self.assertIn("simbolo", messages)
        self.assertFalse(User.objects.filter(email="debil@example.com").exists())

    def test_cannot_register_as_admin(self):
        payload = {
            "email": "fakeadmin@example.com",
            "password": "ClaveSegura123!",
            "rol": "admin",
        }
        response = self.client.post("/api/v1/auth/register/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_register_without_telefono_rejected(self):
        payload = {
            "email": "sintelefono@example.com",
            "password": "ClaveSegura123!",
            "rol": "cliente",
        }
        response = self.client.post("/api/v1/auth/register/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(
            User.objects.filter(email="sintelefono@example.com").exists()
        )

    def test_register_duplicate_phone_other_format_rejected(self):
        User.objects.create_user(
            email="duplicado@example.com",
            password="ClaveSegura123!",
            telefono="+525555555570",
        )
        payload = {
            "email": "nuevo@example.com",
            "telefono": "55 5555 5570",
            "password": "ClaveSegura123!",
            "rol": "cliente",
        }
        response = self.client.post("/api/v1/auth/register/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("ya esta registrado", response.data["telefono"][0])
        self.assertFalse(User.objects.filter(email="nuevo@example.com").exists())

    def test_register_stores_canonical_phone(self):
        payload = {
            "email": "canonico@example.com",
            "telefono": "55-5555-5571",
            "password": "ClaveSegura123!",
            "rol": "cliente",
        }
        response = self.client.post("/api/v1/auth/register/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        user = User.objects.get(email="canonico@example.com")
        self.assertEqual(user.telefono, "+525555555571")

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


class TokenLoginTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.user = User.objects.create_user(
            email="identificador@example.com",
            password="ClaveSegura123!",
            telefono="+525555555580",
        )

    def _login(self, identifier):
        return self.client.post(
            "/api/v1/auth/jwt/create/",
            {"identifier": identifier, "password": "ClaveSegura123!"},
            format="json",
        )

    def test_login_by_email_identifier(self):
        response = self._login("identificador@example.com")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)

    def test_login_by_phone_variant(self):
        response = self._login("55 5555 5580")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_unknown_and_wrong_password_same_generic_error(self):
        unknown = self.client.post(
            "/api/v1/auth/jwt/create/",
            {"identifier": "nadie@example.com", "password": "ClaveSegura123!"},
            format="json",
        )
        wrong = self.client.post(
            "/api/v1/auth/jwt/create/",
            {"identifier": "identificador@example.com", "password": "incorrecta"},
            format="json",
        )
        self.assertEqual(unknown.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(wrong.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(unknown.data, wrong.data)
        self.assertNotIn("access", unknown.data)

    def test_injection_like_identifier_is_literal(self):
        response = self._login("' OR 1=1 --")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertNotIn("access", response.data)

    def test_throttle_limits_repeated_attempts(self):
        last = None
        for _ in range(11):
            last = self.client.post(
                "/api/v1/auth/jwt/create/",
                {"identifier": "fuerza@example.com", "password": "incorrecta"},
                format="json",
            )
        self.assertEqual(last.status_code, status.HTTP_429_TOO_MANY_REQUESTS)


@override_settings(GOOGLE_OAUTH_CLIENT_ID="test-client.apps.googleusercontent.com")
class GoogleLoginTests(APITestCase):
    def setUp(self):
        cache.clear()

    def _post_google(self, claims=None, side_effect=None):
        target = "domains.identity.users.views.google_id_token.verify_oauth2_token"
        with patch(target, return_value=claims, side_effect=side_effect):
            return self.client.post(
                "/api/v1/auth/google/",
                {"id_token": "token-falso"},
                format="json",
            )

    def test_verified_email_creates_account_and_tokens(self):
        response = self._post_google(
            {
                "email": "google@example.com",
                "email_verified": True,
                "given_name": "Gaby",
                "family_name": "Prueba",
            }
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data["tokens"])
        self.assertTrue(User.objects.filter(email="google@example.com").exists())

    def test_unverified_email_rejected_without_creating_account(self):
        response = self._post_google(
            {"email": "noverificado@example.com", "email_verified": False}
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(response.data["detail"], "Credenciales inválidas.")
        self.assertFalse(
            User.objects.filter(email="noverificado@example.com").exists()
        )

    def test_invalid_token_same_generic_error(self):
        response = self._post_google(side_effect=ValueError("bad token"))
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(response.data["detail"], "Credenciales inválidas.")


class OnboardingTests(APITestCase):
    def _pending_user(self, email="pending@example.com"):
        user = User.objects.create_user(
            email=email, password="ClaveSegura123!", telefono=None
        )
        self.client.force_authenticate(user=user)
        return user

    def test_complete_onboarding(self):
        user = self._pending_user()
        response = self.client.post(
            "/api/v1/users/me/onboarding/",
            {
                "rol": "trabajador",
                "first_name": "Ana",
                "last_name": "López",
                "telefono": "55 5555 5595",
                "complete": True,
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        user.refresh_from_db()
        self.assertEqual(user.rol, "trabajador")
        self.assertEqual(user.telefono, "+525555555595")
        self.assertIsNotNone(user.onboarding_completed_at)

    def test_duplicate_phone_rejected_and_stays_incomplete(self):
        User.objects.create_user(
            email="otro@example.com",
            password="ClaveSegura123!",
            telefono="+525555555596",
        )
        user = self._pending_user()
        response = self.client.post(
            "/api/v1/users/me/onboarding/",
            {
                "rol": "cliente",
                "first_name": "Ana",
                "last_name": "López",
                "telefono": "5555555596",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        user.refresh_from_db()
        self.assertIsNone(user.onboarding_completed_at)

    def test_invalid_rol_rejected(self):
        user = self._pending_user()
        response = self.client.post(
            "/api/v1/users/me/onboarding/",
            {
                "rol": "admin",
                "first_name": "Ana",
                "last_name": "López",
                "telefono": "5555555597",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        user.refresh_from_db()
        self.assertIsNone(user.onboarding_completed_at)

    def test_completed_profile_rol_not_changed_by_onboarding(self):
        from django.utils import timezone

        completed_at = timezone.now()
        user = User.objects.create_user(
            email="hecho@example.com",
            password="ClaveSegura123!",
            telefono="+525555555598",
            rol="cliente",
            onboarding_completed_at=completed_at,
        )
        self.client.force_authenticate(user=user)
        response = self.client.post(
            "/api/v1/users/me/onboarding/",
            {
                "rol": "trabajador",
                "first_name": "Ana",
                "last_name": "López",
                "telefono": "5555555598",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        user.refresh_from_db()
        self.assertEqual(user.rol, "cliente")
        self.assertEqual(user.onboarding_completed_at, completed_at)

    def test_partial_save_persists_rol_without_completing(self):
        user = self._pending_user()
        response = self.client.post(
            "/api/v1/users/me/onboarding/",
            {"rol": "trabajador"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        user.refresh_from_db()
        self.assertEqual(user.rol, "trabajador")
        self.assertIsNone(user.onboarding_completed_at)

    def test_final_complete_requires_phone(self):
        user = self._pending_user()
        response = self.client.post(
            "/api/v1/users/me/onboarding/",
            {
                "rol": "cliente",
                "first_name": "Ana",
                "last_name": "López",
                "complete": True,
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        user.refresh_from_db()
        self.assertIsNone(user.onboarding_completed_at)

    def test_partial_then_final_complete(self):
        user = self._pending_user()
        first = self.client.post(
            "/api/v1/users/me/onboarding/",
            {"rol": "trabajador"},
            format="json",
        )
        self.assertEqual(first.status_code, status.HTTP_200_OK)
        response = self.client.post(
            "/api/v1/users/me/onboarding/",
            {
                "first_name": "Ana",
                "last_name": "López",
                "telefono": "5555555599",
                "complete": True,
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        user.refresh_from_db()
        self.assertEqual(user.rol, "trabajador")
        self.assertIsNotNone(user.onboarding_completed_at)

    def test_completion_percent_by_role_and_verification(self):
        from django.utils import timezone

        from domains.identity.verifications.models import Verification

        client_user = User.objects.create_user(
            email="pct-cliente@example.com",
            password="ClaveSegura123!",
            rol="cliente",
            first_name="Ana",
            last_name="Lopez",
            telefono="+525555555560",
            onboarding_completed_at=timezone.now(),
        )
        self.client.force_authenticate(client_user)
        me = self.client.get("/api/v1/users/me/")
        self.assertEqual(me.data["profile_completion_percent"], 100)
        self.assertEqual(me.data["profile_pending_items"], [])

        worker = User.objects.create_user(
            email="pct-worker@example.com",
            password="ClaveSegura123!",
            rol="trabajador",
            first_name="Luis",
            last_name="Perez",
            telefono="+525555555561",
            onboarding_completed_at=timezone.now(),
        )
        self.client.force_authenticate(worker)
        me = self.client.get("/api/v1/users/me/")
        self.assertEqual(me.data["profile_completion_percent"], 60)
        self.assertEqual(
            me.data["profile_pending_items"],
            ["documento_enviado", "verificacion_aprobada"],
        )

        verification = Verification.objects.create(
            worker=worker,
            document_type="ine",
            document_number="X123",
            status=Verification.STATUS_PENDING,
        )
        me = self.client.get("/api/v1/users/me/")
        self.assertEqual(me.data["profile_completion_percent"], 80)

        verification.status = Verification.STATUS_VERIFIED
        verification.save(update_fields=["status", "updated_at"])
        me = self.client.get("/api/v1/users/me/")
        self.assertEqual(me.data["profile_completion_percent"], 100)
        self.assertEqual(me.data["profile_pending_items"], [])

    def test_me_exposes_onboarding_completed_at(self):
        user = self._pending_user()
        response = self.client.get("/api/v1/users/me/")
        self.assertIn("onboarding_completed_at", response.data)
        self.assertIsNone(response.data["onboarding_completed_at"])
        self.assertEqual(user.email, "pending@example.com")


class IdentifierCheckTests(APITestCase):
    def setUp(self):
        cache.clear()
        User.objects.create_user(
            email="existe@example.com",
            password="ClaveSegura123!",
            telefono="+525555555570",
        )

    def test_existing_email_case_insensitive(self):
        response = self.client.get(
            "/api/v1/auth/check/?identifier=EXISTE@example.com"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["exists"])

    def test_existing_phone_variant(self):
        response = self.client.get("/api/v1/auth/check/?identifier=5555555570")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["exists"])

    def test_unknown_identifier(self):
        response = self.client.get(
            "/api/v1/auth/check/?identifier=nadie@example.com"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(response.data["exists"])

    def test_missing_identifier_bad_request(self):
        response = self.client.get("/api/v1/auth/check/")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
