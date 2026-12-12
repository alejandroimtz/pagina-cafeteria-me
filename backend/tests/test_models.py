"""Pruebas de los modelos: las REGLAS viven en la base (CHECK, FK, UNIQUE) y aquí comprobamos
que PostgreSQL rechaza los datos inválidos, aunque alguien se salte la API.
"""

import datetime as dt
from typing import Any

import pytest
from alembic import command
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models import Branch, GalleryPhoto, MenuCategory, MenuGroup, MenuItem, ScheduleSlot, Showing
from tests.conftest import alembic_config


# ---------- fábricas: crean objetos válidos; cada prueba cambia solo lo que quiere probar ----------
def make_branch(slug: str = 'foro', **changes: Any) -> Branch:
    values: dict[str, Any] = {
        'slug': slug,
        'name': 'Foro&Café',
        'maps_name': 'Mientras Espero Foro&Café',
        'street': 'Dr. Ricardo Cacho Jiménez 109',
        'neighborhood': 'Centro de la Ciudad',
        'postal_code': '75700',
        'city': 'Tehuacán',
        'state': 'Puebla',
        'country': 'MX',
        'maps_url': 'https://maps.app.goo.gl/ejemplo',
        'latitude': 18.46,
        'longitude': -97.39,
        'time_zone': 'America/Mexico_City',
    }
    return Branch(**(values | changes))


def make_showing(branch: Branch, **changes: Any) -> Showing:
    values: dict[str, Any] = {
        'branch': branch,
        'kind': 'film',
        'title': 'Amélie',
        'date': dt.date(2026, 12, 12),
        'time': dt.time(19, 0),
        'price_kind': 'free',
    }
    return Showing(**(values | changes))


def make_item(db: Session, **changes: Any) -> MenuItem:
    category = MenuCategory(slug='calientes', title='Bebidas calientes')
    group = MenuGroup(category=category, title='Barra de espresso')
    values: dict[str, Any] = {'group': group, 'name': 'Espresso', 'price': 34}
    item = MenuItem(**(values | changes))
    db.add(item)
    return item


def assert_rejected(db: Session, constraint: str) -> None:
    """Comprueba que PostgreSQL rechazó el guardado por la restricción esperada (y no por otra)."""
    with pytest.raises(IntegrityError, match=constraint):
        db.flush()


# ---------- migraciones ----------
def test_los_modelos_coinciden_con_las_migraciones(test_database_url: str, migrated_engine: object) -> None:
    # Falla si alguien cambió un modelo y olvidó crear la migración
    command.check(alembic_config(test_database_url))


# ---------- casas y horarios ----------
def test_casa_con_horario_ordenado(db: Session) -> None:
    branch = make_branch()
    branch.schedule = [
        ScheduleSlot(days=[0], label='Domingo', opens=dt.time(14), closes=dt.time(22, 30), position=1),
        ScheduleSlot(
            days=[1, 2, 3, 4, 5, 6], label='Lunes a sábado', opens=dt.time(12), closes=dt.time(22, 30)
        ),
    ]
    db.add(branch)
    db.flush()
    db.expire_all()  # olvida lo que hay en memoria: lo siguiente se lee de PostgreSQL

    saved = db.scalars(select(Branch).where(Branch.slug == 'foro')).one()
    assert [slot.label for slot in saved.schedule] == ['Lunes a sábado', 'Domingo']
    assert saved.schedule[0].days == [1, 2, 3, 4, 5, 6]
    assert saved.created_at is not None


def test_quitar_un_tramo_lo_borra(db: Session) -> None:
    branch = make_branch()
    branch.schedule = [ScheduleSlot(days=[0], label='Domingo', opens=dt.time(14), closes=dt.time(22))]
    db.add(branch)
    db.flush()

    branch.schedule.clear()  # delete-orphan: sin casa, el tramo se borra
    db.flush()
    assert db.scalars(select(ScheduleSlot)).all() == []


@pytest.mark.parametrize('days', [[], [7], [-1, 2]])
def test_dias_invalidos(db: Session, days: list[int]) -> None:
    branch = make_branch()
    branch.schedule = [ScheduleSlot(days=days, label='?', opens=dt.time(9), closes=dt.time(18))]
    db.add(branch)
    assert_rejected(db, 'valid_days')


def test_slug_con_formato_invalido(db: Session) -> None:
    db.add(make_branch(slug='Foro Café'))
    assert_rejected(db, 'slug_format')


def test_slug_repetido(db: Session) -> None:
    db.add_all([make_branch(), make_branch()])
    assert_rejected(db, 'uq_branches_slug')


# ---------- menú ----------
def test_producto_sin_etiquetas_guarda_lista_vacia(db: Session) -> None:
    item = make_item(db)
    db.flush()
    db.refresh(item)
    assert item.tags == []


def test_precio_negativo(db: Session) -> None:
    make_item(db, price=-5)
    assert_rejected(db, 'price_not_negative')


def test_etiqueta_desconocida(db: Session) -> None:
    make_item(db, tags=['de-la-casa', 'picante'])
    assert_rejected(db, 'known_tags')


def test_no_se_borra_una_categoria_con_productos(db: Session) -> None:
    item = make_item(db)
    db.flush()
    db.delete(item.group.category)
    assert_rejected(db, 'fk_menu_groups_category_id_menu_categories')


# ---------- cartelera ----------
def test_pelicula_y_evento_validos(db: Session) -> None:
    branch = make_branch()
    film = make_showing(branch, director='Jean-Pierre Jeunet', year=2001, runtime_minutes=122)
    event = make_showing(
        branch, kind='event', title='Noche de jazz', category='Música en vivo', time=None, price_kind='tbd'
    )
    paid = make_showing(branch, price_kind='paid', price_amount=60)
    db.add_all([film, event, paid])
    db.flush()
    assert film.featured is False and film.is_sample is False


@pytest.mark.parametrize(
    ('changes', 'constraint'),
    [
        ({'price_kind': 'free', 'price_amount': 80}, 'price_amount_matches_kind'),  # libre con precio
        ({'price_kind': 'paid'}, 'price_amount_matches_kind'),  # de pago sin monto
        ({'price_kind': 'paid', 'price_amount': 0}, 'price_amount_matches_kind'),
        ({'price_kind': 'gratis'}, 'ck_showings_price_kind'),
        # Un tipo desconocido rompe dos reglas; PostgreSQL reporta la primera que revisa
        ({'kind': 'concierto'}, 'ck_showings_(kind|category_matches_kind)'),
        ({'kind': 'event'}, 'category_matches_kind'),  # evento sin categoría
        ({'category': 'Música'}, 'category_matches_kind'),  # película con categoría
        ({'kind': 'event', 'category': 'Taller', 'director': 'X'}, 'film_fields_only_for_films'),
        ({'year': 1500}, 'year_range'),
        ({'runtime_minutes': 0}, 'runtime_positive'),
        ({'image_name': 'foro-carteles'}, 'image_has_alt'),  # foto sin texto alternativo
    ],
)
def test_funciones_invalidas(db: Session, changes: dict[str, Any], constraint: str) -> None:
    db.add(make_showing(make_branch(), **changes))
    assert_rejected(db, constraint)


# ---------- galería ----------
def test_misma_foto_dos_veces_en_una_casa(db: Session) -> None:
    branch = make_branch()
    photo = {'image_name': 'barra', 'title': 'La barra', 'alt': 'Barra de la cafetería'}
    db.add_all([GalleryPhoto(branch=branch, **photo), GalleryPhoto(branch=branch, **photo)])
    assert_rejected(db, 'uq_gallery_photos_branch_id_image_name')


def test_misma_foto_en_casas_distintas(db: Session) -> None:
    photo = {'image_name': 'barra', 'title': 'La barra', 'alt': 'Barra de la cafetería'}
    db.add_all(
        [
            GalleryPhoto(branch=make_branch('foro'), **photo),
            GalleryPhoto(branch=make_branch('reforma'), **photo),
        ]
    )
    db.flush()  # permitido: la restricción es por casa
