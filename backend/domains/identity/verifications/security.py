"""Cifrado de campos sensibles y hash de documentos.

Los datos extraidos de la INE (CURP, clave de elector, CIC) y el
numero de documento se guardan cifrados (Fernet) o solo como hash
HMAC para detectar duplicados sin conservar el valor en claro.
Sin clave configurada se deriva una local desde SECRET_KEY
(solo desarrollo/tests; produccion debe fijar la dedicada).
"""
import base64
import hashlib
import hmac

from cryptography.fernet import Fernet, InvalidToken
from django.conf import settings


def _fernet() -> Fernet:
    key = getattr(settings, "VERIFICATION_ENCRYPTION_KEY", "") or ""
    if not key:
        # Desarrollo/tests: clave derivada de SECRET_KEY. En produccion
        # debe configurarse VERIFICATION_ENCRYPTION_KEY dedicada.
        key = base64.urlsafe_b64encode(
            hashlib.sha256(settings.SECRET_KEY.encode()).digest()
        )
        return Fernet(key)
    if isinstance(key, str):
        key = key.encode()
    return Fernet(key)


def encrypt_text(value):
    if value in (None, ""):
        return None
    return _fernet().encrypt(str(value).encode()).decode()


def decrypt_text(value):
    if not value:
        return None
    try:
        return _fernet().decrypt(str(value).encode()).decode()
    except InvalidToken:
        return None


def hash_identifier(value) -> str:
    """HMAC-SHA256 estable para detectar el mismo documento en otra cuenta."""
    if value in (None, ""):
        return ""
    pepper = getattr(settings, "VERIFICATION_HASH_PEPPER", "") or settings.SECRET_KEY
    normalized = "".join(str(value).split()).upper().replace("-", "")
    return hmac.new(
        pepper.encode(), f"doc:{normalized}".encode(), hashlib.sha256
    ).hexdigest()
