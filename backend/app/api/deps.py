"""Dependencias que comparten las rutas."""

from typing import Annotated
from urllib.parse import urlsplit

from fastapi import Depends, HTTPException, Path, Request, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import user_from_token
from app.config import get_settings
from app.db import get_session
from app.models import Branch, User
from app.models.branch import SLUG_PATTERN

# Atajo: en las rutas basta con escribir `session: SessionDep`
SessionDep = Annotated[Session, Depends(get_session)]


def branch_from_path(
    # El formato se valida ANTES de consultar: un texto extraño recibe 422 y no llega a la base
    slug: Annotated[str, Path(max_length=40, pattern=SLUG_PATTERN, examples=['foro'])],
    session: SessionDep,
) -> Branch:
    """Busca la casa de la URL; si no existe, responde 404 y la ruta ni siquiera se ejecuta."""
    branch = session.scalars(select(Branch).where(Branch.slug == slug)).one_or_none()
    if branch is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, 'Esa casa no existe')
    return branch


BranchDep = Annotated[Branch, Depends(branch_from_path)]


# ---------- sesión ----------
def cookie_name() -> str:
    """El prefijo __Host- hace que el navegador exija HTTPS y rechace la cookie si otro subdominio
    intenta escribirla. Necesita HTTPS, así que en desarrollo va sin prefijo."""
    return 'sesion' if get_settings().is_development else '__Host-sesion'


def session_token(request: Request) -> str | None:
    return request.cookies.get(cookie_name())


SessionToken = Annotated[str | None, Depends(session_token)]


def current_user(session: SessionDep, token: SessionToken) -> User:
    """Exige una sesión vigente. Cualquier ruta que pida `user: CurrentUser` queda protegida."""
    user = user_from_token(session, token) if token else None
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, 'Inicia sesión para continuar')
    return user


# Tres niveles de permiso. Cada uno exige el anterior:
#   CurrentUser → tiene sesión. Solo para /api/auth (ver quién soy, cambiar mi contraseña)
#   PanelUser   → además ya cambió su contraseña temporal. Para editar contenido (sprint 5)
#   OwnerUser   → además es dueño. Para administrar cuentas
CurrentUser = Annotated[User, Depends(current_user)]


def panel_user(user: CurrentUser) -> User:
    if user.must_change_password:
        raise HTTPException(status.HTTP_403_FORBIDDEN, 'Cambia tu contraseña temporal para continuar')
    return user


PanelUser = Annotated[User, Depends(panel_user)]


def owner_user(user: PanelUser) -> User:
    # 401 = no sé quién eres; 403 = sé quién eres, pero no tienes permiso
    if user.role != 'owner':
        raise HTTPException(status.HTTP_403_FORBIDDEN, 'Solo el dueño puede hacer esto')
    return user


OwnerUser = Annotated[User, Depends(owner_user)]


def no_store(response: Response) -> None:
    """Que ningún caché guarde respuestas con datos de las cuentas."""
    response.headers['Cache-Control'] = 'no-store'


def reject_foreign_origin(request: Request) -> None:
    """Defensa contra CSRF: otro sitio no puede hacer que tu navegador ESCRIBA aquí con tu sesión.

    El navegador siempre dice desde qué sitio sale un POST (cabecera Origin) y la página no puede
    falsificarlo. Se aceptan los orígenes de CORS_ORIGINS y el propio dominio de la API.
    Sin Origin no es un navegador (curl, pruebas): no hay sesión ajena que aprovechar.
    """
    origin = request.headers.get('origin')
    if request.method in ('GET', 'HEAD', 'OPTIONS') or origin is None:
        return
    if origin in get_settings().cors_origins or urlsplit(origin).netloc == request.headers.get('host'):
        return
    raise HTTPException(status.HTTP_403_FORBIDDEN, 'Petición rechazada: viene de otro sitio')
