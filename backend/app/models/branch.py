"""Sucursales ("casas") y sus horarios. Equivale a Branch y DaySchedule de src/types/business.ts."""

from datetime import time

from sqlalchemy import CheckConstraint, Double, ForeignKey, SmallInteger, String
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, Positioned, Timestamps

# Texto para URL: minúsculas, números y guiones ("reforma", "foro"). Lo reutilizan otras tablas.
SLUG_PATTERN = '^[a-z0-9]+(-[a-z0-9]+)*$'


class Branch(Timestamps, Base):
    __tablename__ = 'branches'

    id: Mapped[int] = mapped_column(primary_key=True)
    # El sitio identifica cada casa con este texto (BRANCH_PAGE en src/config/site.ts).
    # El id numérico es interno: si algún día cambia el slug, nada se rompe por dentro.
    slug: Mapped[str] = mapped_column(String(40), unique=True)
    name: Mapped[str] = mapped_column(String(80))
    maps_name: Mapped[str] = mapped_column(String(120))

    # Dirección "aplanada" en columnas: siempre tiene las mismas partes y así se puede filtrar
    street: Mapped[str] = mapped_column(String(120))
    neighborhood: Mapped[str] = mapped_column(String(120))
    postal_code: Mapped[str] = mapped_column(String(10))
    city: Mapped[str] = mapped_column(String(80))
    state: Mapped[str] = mapped_column(String(80))
    country: Mapped[str] = mapped_column(String(2))  # código ISO: "MX"

    maps_url: Mapped[str] = mapped_column(String(300))
    latitude: Mapped[float] = mapped_column(Double)
    longitude: Mapped[float] = mapped_column(Double)
    time_zone: Mapped[str] = mapped_column(String(64))  # IANA: "America/Mexico_City"
    instagram: Mapped[str | None] = mapped_column(String(300))
    facebook: Mapped[str | None] = mapped_column(String(300))

    # Los horarios SON parte de la casa: si se quita un tramo de esta lista, se borra de la base
    # (delete-orphan), y siempre llegan ordenados.
    schedule: Mapped[list[ScheduleSlot]] = relationship(
        back_populates='branch', cascade='all, delete-orphan', order_by='ScheduleSlot.position'
    )

    __table_args__ = (
        CheckConstraint(f"slug ~ '{SLUG_PATTERN}'", name='slug_format'),
        CheckConstraint('latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180', name='geo_range'),
        CheckConstraint("country ~ '^[A-Z]{2}$'", name='country_iso'),
    )

    def __repr__(self) -> str:
        return f'Branch(slug={self.slug!r})'


class ScheduleSlot(Positioned, Base):
    """Un tramo del horario: "Lunes a sábado, 12:00 a 22:30"."""

    __tablename__ = 'schedule_slots'

    id: Mapped[int] = mapped_column(primary_key=True)
    # ondelete CASCADE: si se borra la casa, PostgreSQL borra sus horarios (no tienen sentido solos)
    branch_id: Mapped[int] = mapped_column(ForeignKey('branches.id', ondelete='CASCADE'), index=True)
    # Días como los numera JavaScript: 0 = domingo ... 6 = sábado. Una lista en UNA columna
    # (ARRAY de PostgreSQL), porque siempre se leen y se editan juntos.
    days: Mapped[list[int]] = mapped_column(ARRAY(SmallInteger))
    label: Mapped[str] = mapped_column(String(60))
    opens: Mapped[time]
    closes: Mapped[time]

    branch: Mapped[Branch] = relationship(back_populates='schedule')

    __table_args__ = (
        # Al menos un día, y solo valores de 0 a 6 ("<@" = "está contenido en")
        CheckConstraint(
            'cardinality(days) BETWEEN 1 AND 7 AND days <@ ARRAY[0, 1, 2, 3, 4, 5, 6]::smallint[]',
            name='valid_days',
        ),
        CheckConstraint('opens <> closes', name='opens_differs_from_closes'),
    )
