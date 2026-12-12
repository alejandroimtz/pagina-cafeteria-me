"""Personas que pueden entrar al panel: el dueño y los empleados."""

from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, String, false, true
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, Timestamps

if TYPE_CHECKING:  # solo para el editor: session.py ya importa este archivo y sería un círculo
    from app.models.session import UserSession

USER_ROLES = ('owner', 'employee')

# "ana", "ana.lopez", "ana-2": minúsculas, números y . _ - solo en medio
USERNAME_PATTERN = '^[a-z0-9]+([._-][a-z0-9]+)*$'


class User(Timestamps, Base):
    __tablename__ = 'users'

    id: Mapped[int] = mapped_column(primary_key=True)
    # Nombre de usuario y no correo: el panel no manda correos, así que pedirlo sería
    # guardar un dato personal que no usamos (y que habría que proteger).
    username: Mapped[str] = mapped_column(String(40), unique=True)
    full_name: Mapped[str] = mapped_column(String(80))  # para mostrar: "Ana López"
    # NUNCA la contraseña: solo su hash de Argon2 (app/security.py). De él no se puede regresar.
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(10))

    # Cuando alguien deja de trabajar aquí se DESACTIVA, no se borra: pierde el acceso,
    # pero se conserva el registro de quién fue.
    is_active: Mapped[bool] = mapped_column(default=True, server_default=true())
    # true = entró con una contraseña temporal que le dio el dueño: el panel le pedirá cambiarla
    must_change_password: Mapped[bool] = mapped_column(default=False, server_default=false())

    sessions: Mapped[list[UserSession]] = relationship(back_populates='user', cascade='all, delete-orphan')

    __table_args__ = (
        CheckConstraint(f'role IN {USER_ROLES}', name='role'),
        CheckConstraint(f"username ~ '{USERNAME_PATTERN}'", name='username_format'),
        # Red de seguridad: si un error intentara guardar la contraseña tal cual, la base lo rechaza
        CheckConstraint("starts_with(password_hash, '$argon2id$')", name='password_is_hashed'),
    )

    def __repr__(self) -> str:
        # Sin password_hash a propósito: un repr termina fácilmente en un log
        return f'User(username={self.username!r}, role={self.role!r}, is_active={self.is_active})'
