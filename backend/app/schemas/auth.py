"""Lo que entra y sale de /api/auth."""

from typing import Annotated, Literal

from pydantic import AfterValidator, Field, SecretStr

from app.schemas.base import ApiModel
from app.security import MAX_LENGTH


def _valid_text(secret: SecretStr) -> SecretStr:
    """Rechaza con 422 los caracteres rotos, que harían fallar el cálculo del hash con un 500."""
    try:
        secret.get_secret_value().encode()
    except UnicodeEncodeError:
        raise ValueError('La contraseña tiene caracteres no válidos') from None
    return secret


# SecretStr: si el objeto termina en un log, sale "**********"
PasswordIn = Annotated[SecretStr, Field(max_length=MAX_LENGTH), AfterValidator(_valid_text)]


class LoginIn(ApiModel):
    username: Annotated[str, Field(max_length=100)]
    password: PasswordIn


class PasswordChangeIn(ApiModel):
    current_password: PasswordIn
    new_password: PasswordIn


class MeOut(ApiModel):
    """Quién soy. Sin id ni hash: el panel no los necesita."""

    username: str
    full_name: str
    role: Literal['owner', 'employee']
    must_change_password: bool
