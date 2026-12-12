"""Menú (src/types/menu.ts)."""

from typing import Literal

from app.models import MenuCategory, MenuGroup, MenuItem
from app.schemas.base import ApiModel, Omittable

type TagId = Literal['recomendado', 'nuevo', 'vegetariano', 'vegano', 'de-la-casa']


class MenuItemOut(ApiModel):
    id: str
    name: str
    description: Omittable[str]
    price: int
    tags: list[TagId]

    @classmethod
    def from_model(cls, item: MenuItem) -> MenuItemOut:
        return cls(
            id=str(item.id), name=item.name, description=item.description, price=item.price, tags=item.tags
        )


class MenuGroupOut(ApiModel):
    id: str
    title: str
    description: Omittable[str]
    items: list[MenuItemOut]

    @classmethod
    def from_model(cls, group: MenuGroup) -> MenuGroupOut:
        return cls(
            id=str(group.id),
            title=group.title,
            description=group.description,
            items=[MenuItemOut.from_model(item) for item in group.items],
        )


class MenuCategoryOut(ApiModel):
    id: str  # el slug ("calientes"): el sitio arma con él los id de las pestañas
    title: str
    note: Omittable[str]
    groups: list[MenuGroupOut]

    @classmethod
    def from_model(cls, category: MenuCategory) -> MenuCategoryOut:
        return cls(
            id=category.slug,
            title=category.title,
            note=category.note,
            groups=[MenuGroupOut.from_model(group) for group in category.groups],
        )
