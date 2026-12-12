"""Pruebas de la carga inicial, con el seed_data.json real."""

import datetime as dt

import pytest
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app import seed
from app.config import Settings
from app.models import Base, Branch, GalleryPhoto, MenuCategory, MenuItem, Showing

DATA = seed.load_data()


def count(db: Session, model: type[Base]) -> int:
    return db.scalar(select(func.count()).select_from(model)) or 0


def test_carga_todo_el_contenido(db: Session) -> None:
    seed.seed_content(db, DATA)
    db.flush()
    db.expire_all()

    items = [i for c in DATA['menu'] for g in c['groups'] for i in g['items']]
    assert count(db, Branch) == len(DATA['branches'])
    assert count(db, MenuItem) == len(items)
    assert count(db, GalleryPhoto) == sum(len(g['photos']) for g in DATA['galleries'])
    assert count(db, Showing) == 0  # sin pedirlo, no hay funciones de ejemplo


def test_conserva_el_orden_y_los_datos_del_menu(db: Session) -> None:
    seed.seed_content(db, DATA)
    db.flush()
    db.expire_all()

    saved = [
        (category.slug, group.title, item.name, item.price, item.tags)
        for category in db.scalars(select(MenuCategory).order_by(MenuCategory.position))
        for group in category.groups
        for item in group.items
    ]
    expected = [
        (category['id'], group['title'], item['name'], item['price'], item.get('tags', []))
        for category in DATA['menu']
        for group in category['groups']
        for item in group['items']
    ]
    assert saved == expected


def test_repetirla_no_duplica_ni_pisa_cambios(db: Session) -> None:
    seed.seed_content(db, DATA)
    item = db.scalars(select(MenuItem).limit(1)).one()
    item.price = 999  # el dueño cambió un precio en el panel
    db.flush()
    total = count(db, MenuItem)

    seed.seed_content(db, DATA)
    db.flush()
    db.refresh(item)
    assert item.price == 999
    assert count(db, MenuItem) == total


def test_los_ejemplos_se_renuevan_sin_tocar_las_reales(db: Session) -> None:
    seed.seed_content(db, DATA)
    branch = seed.get_branch(db, 'foro')
    real = Showing(
        branch=branch, kind='film', title='Función real', date=dt.date(2026, 12, 20), price_kind='free'
    )
    db.add(real)

    seed.seed_samples(db, DATA)
    seed.seed_samples(db, DATA)  # dos veces: reemplaza, no acumula
    db.flush()

    samples = db.scalars(select(Showing).where(Showing.is_sample)).all()
    assert len(samples) == len(DATA['sampleShowings'])
    assert db.scalars(select(Showing).where(~Showing.is_sample)).all() == [real]


def test_produccion_rechaza_los_ejemplos(monkeypatch: pytest.MonkeyPatch) -> None:
    production = Settings(_env_file=None, database_url='postgresql://x', environment='production')  # type: ignore[arg-type]
    monkeypatch.setattr(seed, 'get_settings', lambda: production)

    def forbidden() -> None:
        raise AssertionError('no debía abrir la base')

    monkeypatch.setattr(seed.SessionLocal, 'begin', forbidden)
    with pytest.raises(SystemExit) as error:
        seed.main(['--with-samples'])
    assert error.value.code == 2  # argparse sale con 2 cuando un argumento no es válido
