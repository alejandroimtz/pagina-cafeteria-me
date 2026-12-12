"""Administración de usuarios desde la terminal del servidor.

    uv run python -m app.manage create-owner     crea una cuenta de dueño
    uv run python -m app.manage reset-password   pone una contraseña nueva a quien la olvidó
    uv run python -m app.manage list-users       muestra las cuentas

¿Por qué no viene una cuenta "admin" ya creada? Porque su contraseña estaría en el código, que es
lo primero que se prueba en un ataque. El primer dueño se crea aquí, con una contraseña que solo
conoce quien la escribe.
"""

import argparse
import sys
from getpass import getpass

from sqlalchemy import select
from sqlalchemy.exc import OperationalError, ProgrammingError
from sqlalchemy.orm import Session

from app.db import SessionLocal
from app.models import User
from app.users import UserError, create_user, find_user, set_password


def ask_password() -> str:
    """La pide sin mostrarla. No se acepta como argumento (--password ...): quedaría guardada
    en el historial de la terminal y visible en la lista de procesos."""
    password = getpass('Contraseña (no se verá al escribir): ')
    if getpass('Repítela: ') != password:
        raise UserError('Las contraseñas no coinciden.')
    return password


def create_owner(session: Session) -> str:
    username = input('Usuario: ')
    full_name = input('Nombre completo: ')
    user = create_user(
        session,
        username=username,
        full_name=full_name,
        role='owner',
        password=ask_password(),
        temporary=False,
    )
    return f'Listo: dueño "{user.username}" creado.'


def reset_password(session: Session) -> str:
    username = input('Usuario: ')
    user = find_user(session, username)
    if user is None:
        raise UserError(f'No existe el usuario "{username}".')
    # Temporal: quien ejecuta esto conoce la contraseña, así que la persona deberá cambiarla
    set_password(user, ask_password(), temporary=True)
    return f'Listo: "{user.username}" deberá cambiarla la próxima vez que entre.'


def list_users(session: Session) -> str:
    users = session.scalars(select(User).order_by(User.username)).all()
    if not users:
        return 'Todavía no hay usuarios. Crea el primero con: uv run python -m app.manage create-owner'
    return '\n'.join(
        f'{user.username:<20} {user.role:<10} '
        f'{"activo" if user.is_active else "inactivo":<10} {user.full_name}'
        for user in users
    )


COMMANDS = {'create-owner': create_owner, 'reset-password': reset_password, 'list-users': list_users}


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(prog='python -m app.manage', description='Administra los usuarios.')
    parser.add_argument('command', choices=COMMANDS)
    command = COMMANDS[parser.parse_args(argv).command]

    try:
        with SessionLocal.begin() as session:
            message = command(session)
    except UserError as error:
        sys.exit(str(error))
    except OperationalError:
        sys.exit('No hay conexión con la base. ¿Está encendida? Prueba: docker compose up -d')
    except ProgrammingError:
        sys.exit('Faltan tablas en la base. Prueba: uv run alembic upgrade head')
    except KeyboardInterrupt, EOFError:
        sys.exit('\nCancelado: no se guardó nada.')

    print(message)


if __name__ == '__main__':
    main()
