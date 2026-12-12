"""Base de todos los modelos (tablas) de la base de datos."""

from datetime import datetime

from sqlalchemy import DateTime, MetaData, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

# Nombres FIJOS para índices y restricciones. Sin esto, PostgreSQL inventa nombres
# y una migración futura no podría decir "borra la restricción X" de forma confiable.
NAMING_CONVENTION = {
    'ix': 'ix_%(column_0_label)s',
    'uq': 'uq_%(table_name)s_%(column_0_N_name)s',  # todas las columnas: uq_tabla_a_b
    'ck': 'ck_%(table_name)s_%(constraint_name)s',
    'fk': 'fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s',
    'pk': 'pk_%(table_name)s',
}


class Base(DeclarativeBase):
    """Cada clase que herede de Base es una tabla. Base.metadata conoce todas."""

    metadata = MetaData(naming_convention=NAMING_CONVENTION)


class Timestamps:
    """Mixin: añade "cuándo se creó" y "cuándo se editó por última vez".

    Los pone PostgreSQL (server_default), no Python: así son correctos aunque alguien
    inserte datos sin pasar por la API. En el panel (sprint 5) servirán para mostrar
    "editado hace 2 horas".
    """

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class Positioned:
    """Mixin: orden manual (0, 1, 2...). El dueño decide qué va primero, no el orden de creación."""

    position: Mapped[int] = mapped_column(default=0)
