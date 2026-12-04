"""Funciones de la cartelera: películas y eventos (src/types/cartelera.ts).

En TypeScript, Showing = FilmShowing | EventShowing es una unión discriminada por `kind`.
En la base usamos UNA tabla con la columna `kind` y las reglas de la unión escritas como
CHECK: así PostgreSQL rechaza, por ejemplo, un evento sin categoría o "entrada libre con precio".
"""

import datetime as dt  # como módulo: las columnas se llaman `date` y `time` y taparían a los tipos

from sqlalchemy import CheckConstraint, ForeignKey, SmallInteger, String, false
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, Timestamps
from app.models.branch import Branch

SHOWING_KINDS = ('film', 'event')
PRICE_KINDS = ('free', 'paid', 'tbd')


class Showing(Timestamps, Base):
    __tablename__ = 'showings'

    id: Mapped[int] = mapped_column(primary_key=True)
    # Hoy la cartelera es del Foro, pero cada función dice DÓNDE es: si Reforma organiza
    # un evento, no hará falta cambiar la base. También lo usan los datos estructurados (JSON-LD).
    branch_id: Mapped[int] = mapped_column(ForeignKey('branches.id', ondelete='RESTRICT'), index=True)
    kind: Mapped[str] = mapped_column(String(10))
    title: Mapped[str] = mapped_column(String(120))
    # Fecha y hora SEPARADAS y sin zona: son "hora de Tehuacán" (branch.time_zone), igual que en el sitio
    date: Mapped[dt.date] = mapped_column(index=True)  # índice: siempre se consulta "de hoy en adelante"
    time: Mapped[dt.time | None]  # None = hora por confirmar
    description: Mapped[str | None] = mapped_column(String(1000))

    # Precio = unión discriminada en dos columnas: el tipo y, solo si es 'paid', el monto
    price_kind: Mapped[str] = mapped_column(String(10))
    price_amount: Mapped[int | None]

    featured: Mapped[bool] = mapped_column(default=False, server_default=false())
    is_sample: Mapped[bool] = mapped_column(default=False, server_default=false())

    # Imagen para el panel de destacada. Hoy es el nombre de una foto del sitio;
    # en el sprint 6 será la que suban al panel.
    image_name: Mapped[str | None] = mapped_column(String(120))
    image_alt: Mapped[str | None] = mapped_column(String(300))

    # Solo películas (todo opcional: la ficha muestra lo que exista)
    director: Mapped[str | None] = mapped_column(String(120))
    year: Mapped[int | None] = mapped_column(SmallInteger)
    country: Mapped[str | None] = mapped_column(String(80))
    runtime_minutes: Mapped[int | None] = mapped_column(SmallInteger)

    # Solo eventos: "Música en vivo", "Taller"...
    category: Mapped[str | None] = mapped_column(String(60))

    branch: Mapped[Branch] = relationship()

    __table_args__ = (
        CheckConstraint(f'kind IN {SHOWING_KINDS}', name='kind'),
        CheckConstraint(f'price_kind IN {PRICE_KINDS}', name='price_kind'),
        # Monto SI y solo si es de pago, y mayor que cero
        CheckConstraint(
            "(price_kind = 'paid') = (price_amount IS NOT NULL) "
            'AND (price_amount IS NULL OR price_amount > 0)',
            name='price_amount_matches_kind',
        ),
        # Un evento SIEMPRE tiene categoría; una película no tiene categoría
        CheckConstraint(
            "(kind = 'event' AND category IS NOT NULL) OR (kind = 'film' AND category IS NULL)",
            name='category_matches_kind',
        ),
        # La ficha técnica es solo de películas
        CheckConstraint(
            "kind = 'film' OR (director IS NULL AND year IS NULL AND country IS NULL "
            'AND runtime_minutes IS NULL)',
            name='film_fields_only_for_films',
        ),
        CheckConstraint('year IS NULL OR year BETWEEN 1888 AND 2100', name='year_range'),
        CheckConstraint('runtime_minutes IS NULL OR runtime_minutes > 0', name='runtime_positive'),
        # Imagen completa o nada: una foto sin texto alternativo no es accesible
        CheckConstraint('(image_name IS NULL) = (image_alt IS NULL)', name='image_has_alt'),
    )

    def __repr__(self) -> str:
        return f'Showing(id={self.id}, kind={self.kind!r}, title={self.title!r}, date={self.date})'
