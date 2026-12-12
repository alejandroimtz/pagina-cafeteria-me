"""Lo que entra y sale de /api/users (administrar cuentas)."""

import datetime as dt
from typing import Annotated, Literal

from pydantic import Field

from app.schemas.base import ApiModel

type Role = Literal['owner', 'employee']


class UserOut(ApiModel):
    username: str
    full_name: str
    role: Role
    is_active: bool
    must_change_password: bool
    created_at: dt.datetime


class UserCreateIn(ApiModel):
    """Sin contraseña: la genera el servidor."""

    username: Annotated[str, Field(max_length=100)]
    full_name: Annotated[str, Field(max_length=200)]
    role: Role


class UserUpdateIn(ApiModel):
    """Solo cambia lo que venga; lo demás se queda igual."""

    full_name: Annotated[str, Field(max_length=200)] | None = None
    role: Role | None = None
    is_active: bool | None = None


class TemporaryPasswordOut(ApiModel):
    user: UserOut
    # Se enseña UNA vez, para que el dueño se la pase a la persona. Después solo queda el hash.
    temporary_password: str
