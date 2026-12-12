"""Piezas comunes a todos los schemas."""

import datetime as dt
from typing import Annotated, TypeVar

from pydantic import BaseModel, ConfigDict, Field, PlainSerializer
from pydantic.alias_generators import to_camel

T = TypeVar('T')


class ApiModel(BaseModel):
    """Python escribe maps_name; el JSON sale como mapsName, igual que en TypeScript."""

    model_config = ConfigDict(alias_generator=to_camel, validate_by_name=True, from_attributes=True)


# Hora como "19:00" (sin esto, Pydantic entregaría "19:00:00")
ClockTime = Annotated[dt.time, PlainSerializer(lambda value: value.strftime('%H:%M'), return_type=str)]


# Campo opcional de TypeScript (`description?: string`): si no hay valor, NO aparece en el JSON.
# Es distinto de `time: string | null`, que siempre aparece aunque sea null.
# (Alias normal y no `type Omittable[T] = ...`: con esa sintaxis Pydantic ignora el Field.)
Omittable = Annotated[T | None, Field(default=None, exclude_if=lambda value: value is None)]
