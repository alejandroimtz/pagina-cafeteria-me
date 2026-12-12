"""Sesiones y límite de intentos. La parte HTTP (cookies, códigos) está en app/api/auth.py."""

import datetime as dt
import hashlib
import secrets

from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.models import LoginAttempt, User, UserSession
from app.security import hash_password, needs_rehash, verify_password
from app.users import find_user, normalize_username

SESSION_LIFETIME = dt.timedelta(hours=12)  # una jornada: al día siguiente se vuelve a entrar

WINDOW = dt.timedelta(minutes=15)
# Tres límites de intentos fallidos por ventana, porque cada uno cubre un ataque distinto:
MAX_PER_USER_AND_IP = 5  # alguien insistiendo con una cuenta
MAX_PER_IP = 20  # alguien probando la misma contraseña con muchas cuentas
MAX_PER_USER = 30  # muchas computadoras contra una cuenta. Más alto: si fuera 5, cualquiera
#                    podría dejar fuera al dueño con solo equivocarse a propósito


class TooManyAttempts(Exception):
    """Se alcanzó el límite: ni siquiera se comprueba la contraseña."""


def _sha256(text: str) -> str:
    # SHA-256 basta aquí (y no en contraseñas) porque el token es aleatorio y larguísimo: no se adivina
    return hashlib.sha256(text.encode()).hexdigest()


# ---------- límite de intentos ----------
def _reserve_attempt(session: Session, username_hash: str, ip: str) -> None:
    """Apunta el intento ANTES de comprobar la contraseña y cuenta cuántos van.

    Si se apuntara después, 100 peticiones simultáneas verían todas "0 intentos" y pasarían.
    """
    cutoff = dt.datetime.now(dt.UTC) - WINDOW
    session.execute(delete(LoginAttempt).where(LoginAttempt.created_at < cutoff))
    attempt = LoginAttempt(username_hash=username_hash, ip=ip)
    session.add(attempt)
    session.commit()  # visible para las peticiones que llegan al mismo tiempo

    same_user = LoginAttempt.username_hash == username_hash
    same_ip = LoginAttempt.ip == ip
    by_both, by_ip, by_user = session.execute(
        select(
            func.count().filter(same_user, same_ip),
            func.count().filter(same_ip),
            func.count().filter(same_user),
        ).select_from(LoginAttempt)
    ).one()

    if by_both > MAX_PER_USER_AND_IP or by_ip > MAX_PER_IP or by_user > MAX_PER_USER:
        # Un intento bloqueado no cuenta: si no, insistir alargaría el bloqueo para siempre
        session.delete(attempt)
        session.commit()
        raise TooManyAttempts


def check_credentials(session: Session, username: str, password: str, ip: str) -> User | None:
    """La persona, si usuario y contraseña son correctos y su cuenta está activa; si no, None.

    No distingue el motivo: quien llama debe responder siempre el mismo mensaje.
    """
    username_hash = _sha256(normalize_username(username))
    _reserve_attempt(session, username_hash, ip)

    user = find_user(session, username)
    is_valid = verify_password(password, user.password_hash if user else None)
    if user is None or not is_valid or not user.is_active:
        return None

    session.execute(
        delete(LoginAttempt).where(LoginAttempt.username_hash == username_hash, LoginAttempt.ip == ip)
    )
    if needs_rehash(user.password_hash):
        user.password_hash = hash_password(password)
    return user


# ---------- sesiones ----------
def open_session(session: Session, user: User) -> str:
    """Crea la sesión y devuelve el token. Es la ÚNICA vez que existe en el servidor."""
    now = dt.datetime.now(dt.UTC)
    session.execute(delete(UserSession).where(UserSession.expires_at <= now))  # limpia las vencidas
    token = secrets.token_urlsafe(32)  # 256 bits al azar
    session.add(UserSession(token_hash=_sha256(token), user=user, expires_at=now + SESSION_LIFETIME))
    return token


def user_from_token(session: Session, token: str) -> User | None:
    """De quién es la sesión, si sigue vigente y la cuenta sigue activa (se revisa en CADA petición)."""
    return session.scalars(
        select(User)
        .join(UserSession)
        .where(
            UserSession.token_hash == _sha256(token),
            UserSession.expires_at > dt.datetime.now(dt.UTC),
            User.is_active,
        )
    ).one_or_none()


def close_session(session: Session, token: str) -> None:
    session.execute(delete(UserSession).where(UserSession.token_hash == _sha256(token)))
