"""Entrar, salir y cambiar la contraseña propia."""

import logging

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status

from app.api.deps import CurrentUser, SessionDep, SessionToken, cookie_name
from app.auth import (
    SESSION_LIFETIME,
    WINDOW,
    TooManyAttempts,
    check_credentials,
    close_session,
    open_session,
)
from app.config import get_settings
from app.models import User
from app.schemas.auth import LoginIn, MeOut, PasswordChangeIn
from app.users import UserError, set_password

logger = logging.getLogger(__name__)


def no_store(response: Response) -> None:
    """Que ningún caché guarde respuestas con datos de la cuenta."""
    response.headers['Cache-Control'] = 'no-store'


router = APIRouter(prefix='/auth', tags=['Sesión'], dependencies=[Depends(no_store)])


def set_session_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        cookie_name(),
        token,
        max_age=int(SESSION_LIFETIME.total_seconds()),
        path='/',
        httponly=True,  # JavaScript no puede leerla: un script inyectado no se la puede robar
        samesite='strict',  # el navegador no la manda en peticiones iniciadas por OTROS sitios
        secure=not get_settings().is_development,  # en producción, solo por HTTPS
    )


def authenticate(session: SessionDep, request: Request, username: str, password: str) -> User | None:
    ip = request.client.host if request.client else 'desconocida'
    try:
        return check_credentials(session, username, password, ip)
    except TooManyAttempts:
        logger.warning('Inicio de sesión bloqueado por demasiados intentos desde %s', ip)
        minutes = int(WINDOW.total_seconds() // 60)
        raise HTTPException(
            status.HTTP_429_TOO_MANY_REQUESTS,
            f'Demasiados intentos. Espera {minutes} minutos y vuelve a probar.',
            headers={'Retry-After': str(int(WINDOW.total_seconds())), 'Cache-Control': 'no-store'},
        ) from None


@router.post('/login', summary='Iniciar sesión')
def login(
    data: LoginIn, request: Request, response: Response, session: SessionDep, old_token: SessionToken
) -> MeOut:
    user = authenticate(session, request, data.username, data.password.get_secret_value())
    if user is None:
        # El MISMO mensaje si no existe, si la contraseña está mal o si la cuenta está desactivada
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, 'Usuario o contraseña incorrectos')

    if old_token:
        close_session(session, old_token)  # al cambiar de cuenta, la anterior no queda abierta
    token = open_session(session, user)  # siempre un token NUEVO, nunca uno que traiga el navegador
    session.commit()
    set_session_cookie(response, token)
    return MeOut.model_validate(user)


@router.post('/logout', status_code=status.HTTP_204_NO_CONTENT, summary='Cerrar sesión')
def logout(response: Response, session: SessionDep, token: SessionToken) -> None:
    """Borra la sesión en el SERVIDOR, no solo la cookie. Si ya no había sesión, no pasa nada."""
    if token:
        close_session(session, token)
        session.commit()
    response.delete_cookie(
        cookie_name(),
        path='/',
        httponly=True,
        samesite='strict',
        secure=not get_settings().is_development,
    )


@router.get('/me', summary='Quién tiene la sesión abierta')
def me(user: CurrentUser) -> MeOut:
    return MeOut.model_validate(user)


@router.post('/password', summary='Cambiar mi contraseña')
def change_password(
    data: PasswordChangeIn, request: Request, response: Response, session: SessionDep, user: CurrentUser
) -> MeOut:
    """Pide la actual: si alguien dejó el panel abierto, otra persona no puede adueñarse de la cuenta."""
    current, new = data.current_password.get_secret_value(), data.new_password.get_secret_value()
    # Con el mismo límite de intentos que el inicio de sesión
    if authenticate(session, request, user.username, current) is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, 'Tu contraseña actual no es correcta')
    if new == current:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, 'La contraseña nueva debe ser distinta')
    try:
        set_password(user, new, temporary=False)  # cierra TODAS las sesiones de la cuenta
    except UserError as error:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(error)) from None

    token = open_session(session, user)  # y se abre una nueva para este navegador
    session.commit()
    set_session_cookie(response, token)
    return MeOut.model_validate(user)
