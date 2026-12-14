"""Validador de caracteres de contrasena para el registro."""
from django.core.exceptions import ValidationError


class PasswordCharacterValidator:
    """Exige longitud y mezcla de tipos de caracteres.

    Se suma a los validadores de Django (similitud, longitud minima,
    comun y numerica) configurados en settings.AUTH_PASSWORD_VALIDATORS.
    """

    min_length = 8

    def validate(self, password, user=None):
        errors = []
        if len(password) < self.min_length:
            errors.append(
                "La contrasena debe tener al menos 8 caracteres."
            )
        if not any(char.isupper() for char in password):
            errors.append("La contrasena debe incluir una letra mayuscula.")
        if not any(char.islower() for char in password):
            errors.append("La contrasena debe incluir una letra minuscula.")
        if not any(char.isdigit() for char in password):
            errors.append("La contrasena debe incluir un numero.")
        if not any(not char.isalnum() for char in password):
            errors.append("La contrasena debe incluir un simbolo (ej. !@#$%).")
        if errors:
            raise ValidationError(errors)

    def get_help_text(self):
        return (
            "Usa al menos 8 caracteres, con mayuscula, minuscula, "
            "numero y simbolo."
        )
