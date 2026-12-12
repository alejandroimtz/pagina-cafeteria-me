"""Cartelera (src/types/cartelera.ts), con las MISMAS uniones discriminadas que TypeScript."""

import datetime as dt
from typing import Annotated, Literal

from pydantic import Field, TypeAdapter

from app.models import Showing
from app.schemas.base import ApiModel, ClockTime, Omittable


class FreePrice(ApiModel):
    kind: Literal['free'] = 'free'


class PaidPrice(ApiModel):
    kind: Literal['paid'] = 'paid'
    amount: int


class TbdPrice(ApiModel):
    kind: Literal['tbd'] = 'tbd'


# discriminator: Pydantic mira `kind` y sabe qué clase usar, como el switch de TypeScript
PriceOut = Annotated[FreePrice | PaidPrice | TbdPrice, Field(discriminator='kind')]


class ShowingImageOut(ApiModel):
    name: str
    alt: str


class ShowingBaseOut(ApiModel):
    id: str
    title: str
    date: dt.date
    time: ClockTime | None
    price: PriceOut
    description: Omittable[str]
    featured: bool
    image: Omittable[ShowingImageOut]
    is_sample: bool


class FilmShowingOut(ShowingBaseOut):
    kind: Literal['film']
    director: Omittable[str]
    year: Omittable[int]
    country: Omittable[str]
    runtime_minutes: Omittable[int]


class EventShowingOut(ShowingBaseOut):
    kind: Literal['event']
    category: str


ShowingOut = Annotated[FilmShowingOut | EventShowingOut, Field(discriminator='kind')]
_showing_adapter: TypeAdapter[FilmShowingOut | EventShowingOut] = TypeAdapter(ShowingOut)


def showing_out(showing: Showing) -> FilmShowingOut | EventShowingOut:
    """Fila plana → película o evento. Los campos que no son de su tipo se ignoran."""
    price: dict[str, object] = {'kind': showing.price_kind}
    if showing.price_amount is not None:
        price['amount'] = showing.price_amount

    image = {'name': showing.image_name, 'alt': showing.image_alt} if showing.image_name else None

    return _showing_adapter.validate_python(
        {
            'id': str(showing.id),
            'kind': showing.kind,
            'title': showing.title,
            'date': showing.date,
            'time': showing.time,
            'price': price,
            'description': showing.description,
            'featured': showing.featured,
            'image': image,
            'is_sample': showing.is_sample,
            'director': showing.director,
            'year': showing.year,
            'country': showing.country,
            'runtime_minutes': showing.runtime_minutes,
            'category': showing.category,
        },
        by_name=True,
    )
