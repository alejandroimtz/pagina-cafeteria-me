"""Operaciones con usuarios. Las usan la terminal (app/manage.py) y, más adelante, el panel:
las reglas están aquí UNA vez y nadie puede saltárselas.
"""

import re

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import User
from app.models.user import USER_ROLES, USERNAME_PATTERN
from app.security import hash_password, password_problem


class UserError(ValueError):
    """Un dato no es válido. El mensaje está escrito para mostrárselo a la persona."""


def normalize_username(username: str) -> str:
    """ "  Ana " y "ana" son la misma persona (el celular suele poner mayúscula al inicio)."""
    return username.strip().lower()


def find_user(session: Session, username: str) -> User | None:
    username = normalize_username(username)
    if not re.fullmatch(USERNAME_PATTERN, username):
        return None  # con ese formato no puede existir: ni se pregunta a la base
    return session.scalars(select(User).where(User.username == username)).one_or_none()


def clean_full_name(full_name: str) -> str:
    full_name = ' '.join(full_name.split())  # quita espacios de más
    if not 1 <= len(full_name) <= 80 or not full_name.isprintable():
        raise UserError('El nombre debe tener entre 1 y 80 caracteres.')
    return full_name


def create_user(
    session: Session, *, username: str, full_name: str, role: str, password: str, temporary: bool
) -> User:
    username = normalize_username(username)
    full_name = clean_full_name(full_name)

    if len(username) > 40 or not re.fullmatch(USERNAME_PATTERN, username):
        raise UserError('El usuario solo lleva letras sin acento, números y . _ - en medio (máximo 40).')
    if role not in USER_ROLES:
        raise UserError(f'El rol debe ser uno de: {", ".join(USER_ROLES)}.')
    if find_user(session, username):
        raise UserError(f'Ya existe el usuario "{username}".')

    user = User(username=username, full_name=full_name, role=role)
    set_password(user, password, temporary=temporary)
    session.add(user)
    return user


def set_password(user: User, password: str, *, temporary: bool) -> None:
    """temporary=True: se la puso otra persona, así que tendrá que cambiarla al entrar."""
    if problem := password_problem(password, user.username):
        raise UserError(problem)
    user.password_hash = hash_password(password)
    user.must_change_password = temporary
    # Cierra todas sus sesiones: si la cambió porque alguien más entró, esa persona queda fuera
    user.sessions.clear()


def update_user(
    session: Session,
    user: User,
    *,
    changed_by: User,
    full_name: str | None = None,
    role: str | None = None,
    is_active: bool | None = None,
) -> None:
    """Cambia una cuenta. None = no tocar ese dato."""
    loses_ownership = user.role == 'owner' and (role == 'employee' or is_active is False)
    if user is changed_by and loses_ownership:
        raise UserError('No puedes quitarte el rol de dueño ni desactivar tu propia cuenta.')
    if loses_ownership:
        _require_another_owner(session, user)

    if full_name is not None:
        user.full_name = clean_full_name(full_name)
    if role is not None:
        user.role = role
    if is_active is not None:
        user.is_active = is_active
        if not is_active:
            user.sessions.clear()  # que no revivan si algún día se reactiva la cuenta


def _require_another_owner(session: Session, user: User) -> None:
    """Siempre debe quedar un dueño activo; si no, nadie podría administrar las cuentas.

    FOR UPDATE bloquea esas filas hasta el commit: si dos dueños se quitan el rol uno al otro
    en el mismo instante, el segundo espera, ve que ya solo queda uno y se le rechaza.
    """
    owners = session.scalars(
        select(User.id).where(User.role == 'owner', User.is_active).order_by(User.id).with_for_update()
    ).all()
    if set(owners) <= {user.id}:
        raise UserError('Es el único dueño activo: primero nombra a otro.')
