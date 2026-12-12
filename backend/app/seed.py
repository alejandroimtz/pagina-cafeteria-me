"""Carga inicial: pasa a la base los datos que hoy viven en el frontend.

    uv run python -m app.seed                  casas, horarios, menú y galería
    uv run python -m app.seed --with-samples   además, las funciones de EJEMPLO

Los datos vienen de app/seed_data.json, que genera `npm run seed:export` a partir de src/data/*.ts.

Se puede ejecutar las veces que sea: cada sección se carga SOLO si su tabla está vacía. Nunca
pisa lo que ya exista, porque después del sprint 5 esos datos los editará el dueño en el panel.
"""

import argparse
import datetime as dt
import json
import sys
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

from sqlalchemy import delete, select
from sqlalchemy.exc import OperationalError, ProgrammingError
from sqlalchemy.orm import Session

from app.config import get_settings
from app.db import SessionLocal
from app.models import (
    Base,
    Branch,
    GalleryPhoto,
    MenuCategory,
    MenuGroup,
    MenuItem,
    ScheduleSlot,
    Showing,
)

DATA_FILE = Path(__file__).with_name('seed_data.json')

type Json = dict[str, Any]


def load_data() -> Json:
    return json.loads(DATA_FILE.read_text(encoding='utf-8'))


def is_empty(session: Session, model: type[Base]) -> bool:
    return session.scalar(select(model).limit(1)) is None


# ---------- traducción: forma del frontend (camelCase, anidada) → modelos ----------
def build_branch(data: Json) -> Branch:
    hours = data['hours']
    return Branch(
        slug=data['id'],
        name=data['name'],
        maps_name=data['mapsName'],
        street=data['address']['street'],
        neighborhood=data['address']['neighborhood'],
        postal_code=data['address']['postalCode'],
        city=data['address']['city'],
        state=data['address']['state'],
        country=data['address']['country'],
        maps_url=data['mapsUrl'],
        latitude=data['geo']['latitude'],
        longitude=data['geo']['longitude'],
        time_zone=hours['timeZone'],
        instagram=data['instagram'],
        facebook=data['facebook'],
        schedule=[
            ScheduleSlot(
                days=slot['days'],
                label=slot['label'],
                opens=dt.time.fromisoformat(slot['opens']),
                closes=dt.time.fromisoformat(slot['closes']),
                position=position,
            )
            for position, slot in enumerate(hours['schedule'])
        ],
    )


def build_category(data: Json, position: int) -> MenuCategory:
    # .get(): los campos opcionales de TypeScript (note?, tags?) no aparecen en el JSON si faltan
    return MenuCategory(
        slug=data['id'],
        title=data['title'],
        note=data.get('note'),
        position=position,
        groups=[
            MenuGroup(
                title=group['title'],
                description=group.get('description'),
                position=group_position,
                items=[
                    MenuItem(
                        name=item['name'],
                        description=item.get('description'),
                        price=item['price'],
                        tags=item.get('tags', []),
                        position=item_position,
                    )
                    for item_position, item in enumerate(group['items'])
                ],
            )
            for group_position, group in enumerate(data['groups'])
        ],
    )


def build_sample_showing(data: Json, branch: Branch, today: dt.date) -> Showing:
    image = data.get('image') or {}
    return Showing(
        branch=branch,
        kind=data['kind'],
        title=data['title'],
        date=today + dt.timedelta(days=data['daysFromToday']),
        time=dt.time.fromisoformat(data['time']) if data['time'] else None,
        description=data.get('description'),
        price_kind=data['price']['kind'],
        price_amount=data['price'].get('amount'),
        featured=data.get('featured', False),
        is_sample=True,  # fijo: de este script jamás sale una función "real"
        image_name=image.get('name'),
        image_alt=image.get('alt'),
        director=data.get('director'),
        year=data.get('year'),
        country=data.get('country'),
        runtime_minutes=data.get('runtimeMinutes'),
        category=data.get('category'),
    )


# ---------- carga ----------
def seed_content(session: Session, data: Json) -> list[str]:
    """Casas, menú y galería. Devuelve un mensaje por sección, para mostrarlo en la terminal."""
    report = []

    if is_empty(session, Branch):
        session.add_all(build_branch(branch) for branch in data['branches'])
        session.flush()  # envía los INSERT ya: la galería necesita encontrar las casas
        report.append(f'Casas: {len(data["branches"])} cargadas')
    else:
        report.append('Casas: ya había datos, no se tocaron')

    if is_empty(session, MenuCategory):
        categories = [build_category(category, i) for i, category in enumerate(data['menu'])]
        session.add_all(categories)
        total = sum(len(group.items) for category in categories for group in category.groups)
        report.append(f'Menú: {total} productos cargados')
    else:
        report.append('Menú: ya había datos, no se tocó')

    if is_empty(session, GalleryPhoto):
        total = 0
        for gallery in data['galleries']:
            branch = get_branch(session, gallery['branchId'])
            for position, photo in enumerate(gallery['photos']):
                session.add(
                    GalleryPhoto(
                        branch=branch,
                        image_name=photo['name'],
                        title=photo['title'],
                        alt=photo['alt'],
                        position=position,
                    )
                )
                total += 1
        report.append(f'Galería: {total} fotos cargadas')
    else:
        report.append('Galería: ya había datos, no se tocó')

    return report


def seed_samples(session: Session, data: Json) -> str:
    """Renueva las funciones de ejemplo con fechas desde HOY. Las reales no se tocan."""
    branch = get_branch(session, 'foro')
    # "Hoy" en Tehuacán, no en el servidor (que en la nube suele estar en UTC)
    today = dt.datetime.now(ZoneInfo(branch.time_zone)).date()

    session.execute(delete(Showing).where(Showing.is_sample))
    showings = [build_sample_showing(item, branch, today) for item in data['sampleShowings']]
    session.add_all(showings)
    return f'Cartelera: {len(showings)} funciones de EJEMPLO, con fechas desde el {today}'


def get_branch(session: Session, slug: str) -> Branch:
    return session.scalars(select(Branch).where(Branch.slug == slug)).one()


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(prog='python -m app.seed', description='Carga los datos iniciales.')
    parser.add_argument(
        '--with-samples', action='store_true', help='agrega o renueva las funciones de ejemplo'
    )
    args = parser.parse_args(argv)

    if args.with_samples and not get_settings().is_development:
        # Publicar funciones inventadas haría que alguien llegara al Foro a ver algo que no existe
        parser.error('--with-samples solo se permite en desarrollo')

    data = load_data()
    try:
        # begin(): UNA transacción. Si algo falla a la mitad, no se guarda nada (todo o nada)
        with SessionLocal.begin() as session:
            report = seed_content(session, data)
            if args.with_samples:
                report.append(seed_samples(session, data))
    except OperationalError:
        sys.exit('No hay conexión con la base. ¿Está encendida? Prueba: docker compose up -d')
    except ProgrammingError:
        sys.exit('Faltan tablas en la base. Prueba: uv run alembic upgrade head')

    print('\n'.join(report))


if __name__ == '__main__':
    main()
