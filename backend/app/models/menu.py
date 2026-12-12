"""Menú compartido por las dos casas: categoría → grupo → producto (src/types/menu.ts)."""

from sqlalchemy import CheckConstraint, ForeignKey, String, text
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, Positioned, Timestamps
from app.models.branch import SLUG_PATTERN

# Las mismas etiquetas que TagId en el frontend. Si se agrega una, hay que crear una migración.
MENU_TAGS = ('recomendado', 'nuevo', 'vegetariano', 'vegano', 'de-la-casa')
_TAGS_SQL = ', '.join(f"'{tag}'" for tag in MENU_TAGS)  # 'recomendado', 'nuevo', ...


class MenuCategory(Positioned, Timestamps, Base):
    """Una pestaña del menú: "Bebidas calientes"."""

    __tablename__ = 'menu_categories'

    id: Mapped[int] = mapped_column(primary_key=True)
    # El sitio arma con él los id de las pestañas (tab-calientes), así que es estable y legible
    slug: Mapped[str] = mapped_column(String(40), unique=True)
    title: Mapped[str] = mapped_column(String(80))
    note: Mapped[str | None] = mapped_column(String(500))

    # passive_deletes='all': al borrar la categoría, SQLAlchemy NO toca a sus grupos y deja que
    # PostgreSQL aplique el RESTRICT (sin esto intentaría ponerles category_id = NULL)
    groups: Mapped[list[MenuGroup]] = relationship(
        back_populates='category', order_by='[MenuGroup.position, MenuGroup.id]', passive_deletes='all'
    )

    __table_args__ = (CheckConstraint(f"slug ~ '{SLUG_PATTERN}'", name='slug_format'),)


class MenuGroup(Positioned, Timestamps, Base):
    """Un grupo dentro de una pestaña: "Barra de espresso"."""

    __tablename__ = 'menu_groups'

    id: Mapped[int] = mapped_column(primary_key=True)
    # RESTRICT: PostgreSQL NO deja borrar una categoría que aún tiene grupos.
    # Así un clic equivocado en el panel no se lleva 20 productos de golpe.
    category_id: Mapped[int] = mapped_column(
        ForeignKey('menu_categories.id', ondelete='RESTRICT'), index=True
    )
    title: Mapped[str] = mapped_column(String(80))
    description: Mapped[str | None] = mapped_column(String(300))

    category: Mapped[MenuCategory] = relationship(back_populates='groups')
    items: Mapped[list[MenuItem]] = relationship(
        back_populates='group', order_by='[MenuItem.position, MenuItem.id]', passive_deletes='all'
    )


class MenuItem(Positioned, Timestamps, Base):
    __tablename__ = 'menu_items'

    id: Mapped[int] = mapped_column(primary_key=True)
    group_id: Mapped[int] = mapped_column(ForeignKey('menu_groups.id', ondelete='RESTRICT'), index=True)
    name: Mapped[str] = mapped_column(String(80))
    description: Mapped[str | None] = mapped_column(String(300))
    price: Mapped[int]  # pesos enteros, como en el sitio: 75 → "$75"
    # server_default: si nadie manda etiquetas, PostgreSQL guarda una lista vacía (no NULL)
    tags: Mapped[list[str]] = mapped_column(ARRAY(String(20)), default=list, server_default=text("'{}'"))

    group: Mapped[MenuGroup] = relationship(back_populates='items')

    __table_args__ = (
        CheckConstraint('price >= 0', name='price_not_negative'),
        CheckConstraint(
            f'tags <@ ARRAY[{_TAGS_SQL}]::varchar[]',
            name='known_tags',
        ),
    )
