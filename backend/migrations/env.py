"""Cómo se conecta Alembic a la base. Se ejecuta con cada comando `alembic ...`."""

from logging.config import fileConfig

from alembic import context
from sqlalchemy import create_engine, pool

from app.config import get_settings
from app.models import Base

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Las tablas que DEBERÍAN existir: autogenerate las compara contra la base real
target_metadata = Base.metadata


def database_url() -> str:
    # Las pruebas pasan su propia URL (una base aparte); si no, la de .env, igual que la API
    url = config.attributes.get('database_url')
    return url or get_settings().database_url.get_secret_value()


def run_migrations_offline() -> None:
    """`alembic upgrade head --sql`: no se conecta; imprime el SQL para revisarlo."""
    context.configure(
        url=database_url(),
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={'paramstyle': 'named'},
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    # NullPool: Alembic se conecta, migra y sale; no necesita un grupo de conexiones
    # connect_timeout: si la base está apagada, avisa en segundos en vez de quedarse esperando minutos
    engine = create_engine(database_url(), poolclass=pool.NullPool, connect_args={'connect_timeout': 5})
    with engine.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
