"""Administrar las cuentas del panel. Solo para dueños."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.api.deps import OwnerUser, SessionDep, no_store, owner_user
from app.models import User
from app.models.user import USERNAME_PATTERN
from app.schemas.users import TemporaryPasswordOut, UserCreateIn, UserOut, UserUpdateIn
from app.security import temporary_password
from app.users import UserError, create_user, find_user, set_password, update_user

# El permiso va en el ROUTER: una ruta nueva en este archivo nace protegida aunque se nos olvide
router = APIRouter(
    prefix='/users', tags=['Cuentas (dueño)'], dependencies=[Depends(owner_user), Depends(no_store)]
)


def user_from_path(
    username: Annotated[str, Path(max_length=40, pattern=USERNAME_PATTERN)], session: SessionDep
) -> User:
    user = find_user(session, username)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, 'Ese usuario no existe')
    return user


# Depends(owner_user) va primero en el router, así que sin permiso se responde 401/403 y nunca 404
TargetUser = Annotated[User, Depends(user_from_path)]


def bad_request(error: UserError) -> HTTPException:
    return HTTPException(status.HTTP_400_BAD_REQUEST, str(error))


@router.get('', summary='Todas las cuentas')
def list_users(session: SessionDep) -> list[UserOut]:
    # Activas primero y, dentro de cada grupo, por nombre
    query = select(User).order_by(User.is_active.desc(), User.full_name, User.id)
    return [UserOut.model_validate(user) for user in session.scalars(query)]


@router.post('', status_code=status.HTTP_201_CREATED, summary='Crear una cuenta')
def create(data: UserCreateIn, session: SessionDep) -> TemporaryPasswordOut:
    password = temporary_password()
    try:
        user = create_user(
            session,
            username=data.username,
            full_name=data.full_name,
            role=data.role,
            password=password,
            temporary=True,
        )
        session.commit()
    except UserError as error:
        raise bad_request(error) from None
    except IntegrityError:
        # Dos dueños crearon el mismo usuario a la vez: la regla UNIQUE de la base decide
        session.rollback()
        raise HTTPException(status.HTTP_400_BAD_REQUEST, 'Ya existe ese usuario.') from None
    return TemporaryPasswordOut(user=UserOut.model_validate(user), temporary_password=password)


@router.patch('/{username}', summary='Cambiar nombre, rol o activar/desactivar')
def update(target: TargetUser, data: UserUpdateIn, session: SessionDep, owner: OwnerUser) -> UserOut:
    try:
        update_user(
            session,
            target,
            changed_by=owner,
            full_name=data.full_name,
            role=data.role,
            is_active=data.is_active,
        )
    except UserError as error:
        raise bad_request(error) from None
    session.commit()
    return UserOut.model_validate(target)


@router.post('/{username}/reset-password', summary='Dar una contraseña temporal nueva')
def reset_password(target: TargetUser, session: SessionDep, owner: OwnerUser) -> TemporaryPasswordOut:
    if target is owner:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST, 'Para cambiar la tuya usa la opción "Cambiar mi contraseña".'
        )
    password = temporary_password()
    set_password(target, password, temporary=True)  # también cierra sus sesiones
    session.commit()
    return TemporaryPasswordOut(user=UserOut.model_validate(target), temporary_password=password)
