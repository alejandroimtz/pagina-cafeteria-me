"""Sesiones abiertas del panel e intentos fallidos de inicio de sesión."""

from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base
from app.models.user import User


class UserSession(Base):
    """Una sesión abierta. Está en la base para poder CERRARLA desde el servidor en cualquier momento."""

    __tablename__ = 'user_sessions'

    id: Mapped[int] = mapped_column(primary_key=True)
    # El token real solo lo tiene el navegador. Aquí va su SHA-256: si alguien robara una copia
    # de la base, no podría usarla para entrar como otra persona.
    token_hash: Mapped[str] = mapped_column(String(64), unique=True)
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id', ondelete='CASCADE'), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)

    user: Mapped[User] = relationship(back_populates='sessions')


class LoginAttempt(Base):
    """Un intento fallido reciente. Se borran solos al salir de la ventana de tiempo."""

    __tablename__ = 'login_attempts'

    id: Mapped[int] = mapped_column(primary_key=True)
    # SHA-256 de lo que se escribió como usuario: a veces la gente teclea ahí su contraseña por error
    username_hash: Mapped[str] = mapped_column(String(64), index=True)
    ip: Mapped[str] = mapped_column(String(45), index=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.clock_timestamp(), index=True
    )
