"""Fixtures compartidas por todas las pruebas (pytest carga este archivo solo).

Las pruebas de la base usan OTRA base, `<nombre>_test`, que se crea desde cero con las
migraciones al iniciar: así nunca tocan tus datos de desarrollo y además prueban que las
migraciones funcionan de verdad.
"""

from collections.abc import Iterator
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import Engine, create_engine, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session

from app.config import get_settings

BACKEND = Path(__file__).resolve().parent.parent


def alembic_config(database_url: str) -> Config:
    config = Config(toml_file=str(BACKEND / 'pyproject.toml'))
    config.attributes['database_url'] = database_url  # env.py la usa en vez de la de .env
    return config


@pytest.fixture(scope='session')
def test_database_url() -> Iterator[str]:
    """Crea la base de pruebas vacía y la borra al terminar (scope=session: una vez por corrida)."""
    url = make_url(get_settings().database_url.get_secret_value())
    test_url = url.set(database=f'{url.database}_test')
    name = test_url.database

    # CREATE/DROP DATABASE no pueden ir dentro de una transacción: AUTOCOMMIT.
    # Nos conectamos a "postgres", la base de mantenimiento que siempre existe.
    admin = create_engine(url.set(database='postgres'), isolation_level='AUTOCOMMIT')
    with admin.connect() as connection:
        connection.execute(text(f'DROP DATABASE IF EXISTS "{name}" WITH (FORCE)'))
        connection.execute(text(f'CREATE DATABASE "{name}"'))

    yield test_url.render_as_string(hide_password=False)

    with admin.connect() as connection:
        connection.execute(text(f'DROP DATABASE IF EXISTS "{name}" WITH (FORCE)'))
    admin.dispose()


@pytest.fixture(scope='session')
def migrated_engine(test_database_url: str) -> Iterator[Engine]:
    """Aplica las migraciones; antes prueba que también se pueden deshacer."""
    config = alembic_config(test_database_url)
    command.upgrade(config, 'head')
    command.downgrade(config, 'base')  # si un downgrade está roto, lo sabremos hoy y no en producción
    command.upgrade(config, 'head')

    engine = create_engine(test_database_url)
    yield engine
    engine.dispose()


@pytest.fixture
def db(migrated_engine: Engine) -> Iterator[Session]:
    """Una sesión por prueba, dentro de una transacción que se DESHACE al terminar.

    Cada prueba ve la base vacía y puede ensuciarla sin afectar a las demás.
    create_savepoint: si la prueba provoca un error (IntegrityError), solo se deshace
    hasta un punto intermedio y la transacción exterior sigue viva para el rollback final.
    """
    with migrated_engine.connect() as connection:
        transaction = connection.begin()
        with Session(bind=connection, join_transaction_mode='create_savepoint') as session:
            yield session
        transaction.rollback()
