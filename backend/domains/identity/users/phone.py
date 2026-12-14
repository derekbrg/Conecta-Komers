"""Normalizacion canonica de telefono mexicano.

Un solo lugar para convertir cualquier formato frecuente
(espacios, guiones, parentesis, prefijo +52 o 52) a la forma
canonica unica `+52XXXXXXXXXX`, de modo que el `unique` de la
base compare siempre el mismo numero.
"""
import re

_COUNTRY_PREFIX = "52"
_NATIONAL_LENGTH = 10


def normalize_mx_phone(value) -> str:
    """Devuelve el telefono en formato `+52` + 10 digitos.

    Lanza ValueError si el numero no es un telefono MX valido.
    Nunca debe registrarse el numero en logs al propagar el error.
    """
    if value is None:
        raise ValueError("telefono no valido")
    digits = re.sub(r"\D", "", str(value))
    if digits.startswith(_COUNTRY_PREFIX) and len(digits) == 12:
        national = digits[2:]
    elif digits.startswith("0") and len(digits) == 11:
        national = digits[1:]
    elif len(digits) == _NATIONAL_LENGTH:
        national = digits
    else:
        raise ValueError("telefono no valido")
    if len(national) != _NATIONAL_LENGTH or national[0] not in "23456789":
        raise ValueError("telefono no valido")
    return f"+52{national}"
