"""Conexión a PostgreSQL con SQLAlchemy.

- engine: mantiene un grupo ("pool") de conexiones abiertas y las reutiliza
  (abrir una conexión nueva en cada petición sería lento).
- get_session: le presta una sesión a cada petición y la cierra al terminar, pase lo que pase.
"""

from collections.abc import Iterator

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.config import get_settings

engine = create_engine(
    get_settings().database_url.get_secret_value(),
    # pool_pre_ping: antes de usar una conexión del grupo, verifica que siga viva
    # (si PostgreSQL se reinició, la descarta y abre otra en vez de fallar)
    pool_pre_ping=True,
    # Si la base no responde en 5 s, se rinde (y /api/health contesta 503) en vez de colgarse
    connect_args={'connect_timeout': 5},
    # Los errores no copian los valores que se querían guardar (nombres, hashes): terminan en logs
    hide_parameters=True,
)

SessionLocal = sessionmaker(engine, expire_on_commit=False)


def get_session() -> Iterator[Session]:
    """Dependencia de FastAPI: `session: Session = Depends(get_session)` en una ruta.

    `yield` entrega la sesión; el `with` la cierra cuando la petición termina,
    aunque haya ocurrido un error (como un try/finally).
    """
    with SessionLocal() as session:
        yield session
