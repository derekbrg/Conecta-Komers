"""Pruebas del dominio Identidad: verificaciones y datos sensibles."""
import tempfile

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase, override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from domains.identity.users.models import User

from .models import Verification
from .security import decrypt_text, encrypt_text, hash_identifier


class SensitiveDataCryptoTests(SimpleTestCase):
    def test_encrypt_roundtrip_and_hash_stable(self):
        token = encrypt_text("CURPA110101HDFXXX01")
        self.assertNotIn("CURPA110101HDFXXX01", token)
        self.assertEqual(decrypt_text(token), "CURPA110101HDFXXX01")
        self.assertEqual(
            hash_identifier("abc-123"), hash_identifier(" ABC123 ")
        )
        self.assertNotEqual(
            hash_identifier("abc-123"), hash_identifier("abc-124")
        )


class VerificationSerializerPrivacyTests(APITestCase):
    def setUp(self):
        self.worker = User.objects.create_user(
            email="verif@example.com",
            password="ClaveSegura123!",
            rol="trabajador",
        )
        self.admin = User.objects.create_user(
            email="adminverif@example.com",
            password="ClaveSegura123!",
            rol="admin",
        )
        self.verification = Verification.objects.create(
            worker=self.worker,
            document_type="ine",
            document_number="",
            document_hash=hash_identifier("ABC123"),
            curp_encrypted=encrypt_text("CURPA110101HDFXXX01"),
            extracted_name_encrypted=encrypt_text("ANA PRUEBA"),
        )

    def test_general_response_hides_sensitive_fields(self):
        self.client.force_authenticate(self.worker)
        response = self.client.get("/api/v1/verifications/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        item = response.data["results"][0]
        self.assertNotIn("document_number", item)
        self.assertNotIn("document_front", item)
        self.assertNotIn("document_back", item)
        self.assertNotIn("selfie_image", item)
        self.assertNotIn("document_photo", item)
        # El titular si ve lo extraido de su propio expediente.
        self.assertEqual(item["extracted_curp"], "CURPA110101HDFXXX01")

    def test_admin_sees_extracted_and_other_worker_sees_nothing(self):
        self.client.force_authenticate(self.admin)
        response = self.client.get("/api/v1/verifications/")
        self.assertEqual(response.data["results"][0]["extracted_name"], "ANA PRUEBA")

        other = User.objects.create_user(
            email="ajeno@example.com",
            password="ClaveSegura123!",
            rol="trabajador",
        )
        self.client.force_authenticate(other)
        response = self.client.get("/api/v1/verifications/")
        self.assertEqual(response.data["count"], 0)


@override_settings(MEDIA_ROOT=tempfile.mkdtemp())
class VerificationImageAccessTests(APITestCase):
    def setUp(self):
        self.worker = User.objects.create_user(
            email="foto@example.com",
            password="ClaveSegura123!",
            rol="trabajador",
        )
        self.admin = User.objects.create_user(
            email="adminfoto@example.com",
            password="ClaveSegura123!",
            rol="admin",
        )
        self.other = User.objects.create_user(
            email="ajeno2@example.com",
            password="ClaveSegura123!",
            rol="trabajador",
        )
        self.verification = Verification.objects.create(
            worker=self.worker,
            document_type="ine",
            document_front=SimpleUploadedFile(
                "front.jpg", b"fake-front", content_type="image/jpeg"
            ),
        )

    def _get_image(self, user, kind="front"):
        self.client.force_authenticate(user)
        return self.client.get(
            f"/api/v1/verifications/{self.verification.id}/images/{kind}/"
        )

    def test_owner_and_admin_can_read_image_other_cannot(self):
        owner = self._get_image(self.worker)
        self.assertEqual(owner.status_code, status.HTTP_200_OK)
        self.assertEqual(b"".join(owner.streaming_content), b"fake-front")

        admin = self._get_image(self.admin)
        self.assertEqual(admin.status_code, status.HTTP_200_OK)

        outsider = self._get_image(self.other)
        self.assertEqual(outsider.status_code, status.HTTP_404_NOT_FOUND)

    def test_invalid_kind_404(self):
        response = self._get_image(self.worker, kind="otra")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


@override_settings(MEDIA_ROOT=tempfile.mkdtemp())
class VerificationPurgeTests(APITestCase):
    def setUp(self):
        from datetime import timedelta
        from io import StringIO

        from django.core.management import call_command
        from django.utils import timezone

        self._call_command = call_command
        self._StringIO = StringIO
        self._timedelta = timedelta
        self._timezone = timezone
        self.worker = User.objects.create_user(
            email="purga@example.com",
            password="ClaveSegura123!",
            rol="trabajador",
        )
        self.admin = User.objects.create_user(
            email="adminpurga@example.com",
            password="ClaveSegura123!",
            rol="admin",
        )
        now = timezone.now()
        self.expired = Verification.objects.create(
            worker=self.worker,
            document_type="ine",
            document_hash="hashconservado",
            document_front=SimpleUploadedFile(
                "front.jpg", b"front-expired", content_type="image/jpeg"
            ),
            status=Verification.STATUS_VERIFIED,
            decided_at=now - timedelta(days=100),
            purge_at=now - timedelta(days=10),
        )
        self.pending = Verification.objects.create(
            worker=self.worker,
            document_type="ine",
            document_front=SimpleUploadedFile(
                "front2.jpg", b"front-pending", content_type="image/jpeg"
            ),
            status=Verification.STATUS_PENDING,
            purge_at=now - timedelta(days=10),
        )

    def test_purge_deletes_images_of_expired_decided_only(self):
        out = self._StringIO()
        self._call_command("purge_expired_verification_images", stdout=out)
        self.assertIn("1 verificaciones", out.getvalue())
        self.expired.refresh_from_db()
        self.assertFalse(self.expired.document_front)
        self.assertEqual(self.expired.document_hash, "hashconservado")
        self.assertEqual(self.expired.status, Verification.STATUS_VERIFIED)
        self.pending.refresh_from_db()
        self.assertTrue(self.pending.document_front)

    def test_approve_sets_decided_and_purge_90_days(self):
        self.client.force_authenticate(self.admin)
        response = self.client.post(
            f"/api/v1/verifications/{self.pending.id}/approve/"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.pending.refresh_from_db()
        self.assertIsNotNone(self.pending.decided_at)
        self.assertEqual(
            self.pending.purge_at - self.pending.decided_at,
            self._timedelta(days=90),
        )


@override_settings(MEDIA_ROOT=tempfile.mkdtemp())
class VerificationCaptureTests(APITestCase):
    def setUp(self):
        self.worker = User.objects.create_user(
            email="captura@example.com",
            password="ClaveSegura123!",
            rol="trabajador",
        )
        self.client.force_authenticate(self.worker)

    def _png(self, lines, size=(1000, 640)):
        from io import BytesIO

        from PIL import Image, ImageDraw, ImageFont

        img = Image.new("RGB", size, "white")
        draw = ImageDraw.Draw(img)
        font = ImageFont.load_default(size=42)
        y = 60
        for line in lines:
            draw.text((60, y), line, fill="black", font=font)
            y += 80
        buffer = BytesIO()
        img.save(buffer, format="PNG")
        buffer.seek(0)
        buffer.name = "captura.png"
        return buffer

    def _payload(self, front, consent=True):
        return {
            "document_type": "ine",
            "document_number": "ABCDEF12345678A1",
            "document_front": front,
            "document_back": self._png(["CIC 1234567890123"]),
            "selfie_image": self._png(["SELFIE"], size=(800, 800)),
            "capture_mode": "live",
            "liveness_passed": True,
            "consent_accepted": consent,
        }

    def test_valid_capture_creates_pending_with_scores(self):
        from unittest.mock import patch

        from .security import decrypt_text

        front = self._png(
            [
                "NOMBRE",
                "ANA PRUEBA",
                "CURP ABCD110101HDFXXX01",
                "CLAVE ABCDEF12345678A1",
            ]
        )
        with patch(
            "domains.identity.verifications.pipeline._face_match_score",
            return_value=0.93,
        ):
            response = self.client.post(
                "/api/v1/verifications/",
                self._payload(front),
                format="multipart",
            )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        record = Verification.objects.get(worker=self.worker)
        self.assertEqual(record.status, Verification.STATUS_PENDING)
        self.assertEqual(record.face_match_score, 0.93)
        self.assertEqual(record.document_number, "")
        self.assertTrue(record.document_hash)
        self.assertEqual(
            decrypt_text(record.curp_encrypted), "ABCD110101HDFXXX01"
        )

    def test_illegible_capture_no_record(self):
        tiny = self._png(["NOMBRE ANA"], size=(120, 90))
        response = self.client.post(
            "/api/v1/verifications/",
            self._payload(tiny),
            format="multipart",
        )
        self.assertEqual(
            response.status_code, status.HTTP_422_UNPROCESSABLE_ENTITY
        )
        self.assertEqual(response.data["stage"], "front_size")
        self.assertEqual(Verification.objects.count(), 0)

    def test_without_consent_no_record(self):
        front = self._png(["NOMBRE ANA"])
        response = self.client.post(
            "/api/v1/verifications/",
            self._payload(front, consent=False),
            format="multipart",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Verification.objects.count(), 0)

    def test_rfc_legacy_path_hashes_number(self):
        response = self.client.post(
            "/api/v1/verifications/",
            {
                "document_type": "rfc",
                "document_number": "ABCD110101XXX",
                "document_photo": self._png(["RFC"]),
            },
            format="multipart",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        record = Verification.objects.get(worker=self.worker)
        self.assertEqual(record.document_number, "")
        self.assertTrue(record.document_hash)


class PipelineTests(SimpleTestCase):
    def _card_image(self, lines, size=(1000, 640)):
        from io import BytesIO

        from PIL import Image, ImageDraw, ImageFont

        img = Image.new("RGB", size, "white")
        draw = ImageDraw.Draw(img)
        draw.rectangle([10, 10, size[0] - 10, size[1] - 10], outline="black", width=4)
        font = ImageFont.load_default(size=42)
        y = 60
        for line in lines:
            draw.text((60, y), line, fill="black", font=font)
            y += 80
        buffer = BytesIO()
        img.save(buffer, format="PNG")
        buffer.seek(0)
        return buffer

    def _noise_image(self):
        from io import BytesIO

        import numpy as np
        from PIL import Image

        rng = np.random.default_rng(7)
        data = rng.integers(0, 255, (800, 800, 3), dtype="uint8")
        buffer = BytesIO()
        Image.fromarray(data).save(buffer, format="PNG")
        buffer.seek(0)
        return buffer

    def test_process_extracts_fields_and_score(self):
        from unittest.mock import patch

        from .pipeline import TechnicalRecaptureError, process_verification_images

        front = self._card_image(
            [
                "NOMBRE",
                "ANA PRUEBA",
                "CURP ABCD110101HDFXXX01",
                "CLAVE ABCDEF12345678A1",
                "VIGENCIA 2026-2036",
            ]
        )
        back = self._card_image(["CIC 1234567890123"])
        selfie = self._noise_image()
        with patch(
            "domains.identity.verifications.pipeline._face_match_score",
            return_value=0.91,
        ):
            result = process_verification_images(front, back, selfie)
        self.assertEqual(result.face_match_score, 0.91)
        self.assertIn("curp", result.extracted)
        self.assertIn("clave_elector", result.extracted)

    def test_tiny_capture_requires_recapture(self):
        from .pipeline import TechnicalRecaptureError, process_verification_images

        tiny = self._card_image(["NOMBRE ANA"], size=(120, 90))
        back = self._card_image(["CIC 1234567890123"])
        selfie = self._noise_image()
        with self.assertRaises(TechnicalRecaptureError) as ctx:
            process_verification_images(tiny, back, selfie)
        self.assertEqual(ctx.exception.stage, "front_size")

    def test_blurry_capture_requires_recapture(self):
        from io import BytesIO

        from PIL import Image

        from .pipeline import TechnicalRecaptureError, process_verification_images

        solid = BytesIO()
        Image.new("RGB", (900, 700), (128, 128, 128)).save(solid, format="PNG")
        solid.seek(0)
        back = self._card_image(["CIC 1234567890123"])
        selfie = self._noise_image()
        with self.assertRaises(TechnicalRecaptureError) as ctx:
            process_verification_images(solid, back, selfie)
        self.assertEqual(ctx.exception.stage, "front_blur")
