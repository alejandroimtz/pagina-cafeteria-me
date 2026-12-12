"""Pruebas de la API de contenido. La referencia es seed_data.json, que sale de los .ts del sitio:
si la respuesta es igual a él, el frontend podrá usarla sin traducir nada.
"""

import datetime as dt
from collections.abc import Iterator
from typing import Any

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import event
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from app import seed
from app.clock import today_in
from app.db import get_session
from app.main import app
from app.models import Showing

DATA = seed.load_data()
TODAY = today_in('America/Mexico_City')


@pytest.fixture
def client(db: Session) -> Iterator[TestClient]:
    """La API usando la base de PRUEBAS, ya con los datos iniciales."""
    seed.seed_content(db, DATA)
    db.flush()
    db.expire_all()
    app.dependency_overrides[get_session] = lambda: db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def add_showing(db: Session, title: str, **changes: Any) -> None:
    values: dict[str, Any] = {'kind': 'film', 'date': TODAY, 'price_kind': 'free'}
    db.add(Showing(branch=seed.get_branch(db, 'foro'), title=title, **(values | changes)))
    db.flush()


def test_casas_iguales_a_las_del_sitio(client: TestClient) -> None:
    assert client.get('/api/branches').json() == DATA['branches']


def test_menu_igual_al_del_sitio(client: TestClient) -> None:
    menu = client.get('/api/menu').json()
    expected = [
        {
            **category,
            'groups': [
                {**group, 'items': [{'tags': [], **item} for item in group['items']]}
                for group in category['groups']
            ],
        }
        for category in DATA['menu']
    ]
    # Los id de grupos y productos ahora los pone la base: se comprueba que sean únicos y se apartan
    for level in (
        [group for category in menu for group in category['groups']],
        [item for category in menu for group in category['groups'] for item in group['items']],
    ):
        ids = [entry.pop('id') for entry in level]
        assert len(set(ids)) == len(ids)
    for category in expected:
        for group in category['groups']:
            del group['id']
            for item in group['items']:
                del item['id']
    assert menu == expected


def test_menu_no_hace_una_consulta_por_grupo(client: TestClient, db: Session) -> None:
    queries: list[str] = []

    def record(_conn: object, _cursor: object, statement: str, *_rest: object) -> None:
        if statement.startswith('SELECT'):
            queries.append(statement)

    connection = db.connection()
    event.listen(connection, 'before_cursor_execute', record)
    client.get('/api/menu')
    event.remove(connection, 'before_cursor_execute', record)
    assert len(queries) == 3  # categorías, grupos y productos


@pytest.mark.parametrize('gallery', DATA['galleries'], ids=lambda gallery: gallery['branchId'])
def test_galeria_igual_a_la_del_sitio(client: TestClient, gallery: dict[str, Any]) -> None:
    assert client.get(f'/api/branches/{gallery["branchId"]}/gallery').json() == gallery


def test_cartelera_igual_a_la_del_sitio(client: TestClient, db: Session) -> None:
    seed.seed_samples(db, DATA)
    db.flush()
    showings = client.get('/api/branches/foro/showings').json()
    for showing in showings:
        assert isinstance(showing.pop('id'), str)
    assert showings == [
        {
            'featured': False,
            **{key: value for key, value in sample.items() if key != 'daysFromToday'},
            'date': str(TODAY + dt.timedelta(days=sample['daysFromToday'])),
            'isSample': True,
        }
        for sample in DATA['sampleShowings']
    ]


def test_cartelera_sin_pasadas_y_en_orden(client: TestClient, db: Session) -> None:
    add_showing(db, 'Ayer', date=TODAY - dt.timedelta(days=1))
    add_showing(db, 'Mañana', date=TODAY + dt.timedelta(days=1), time=dt.time(10))
    add_showing(db, 'Hoy sin hora')
    add_showing(db, 'Hoy a las 8', time=dt.time(20))
    titles = [showing['title'] for showing in client.get('/api/branches/foro/showings').json()]
    assert titles == ['Hoy a las 8', 'Hoy sin hora', 'Mañana']


def test_cartelera_de_cada_casa_por_separado(client: TestClient, db: Session) -> None:
    add_showing(db, 'Solo en el Foro')
    response = client.get('/api/branches/reforma/showings')
    assert response.status_code == 200
    assert response.json() == []  # sin funciones no es un error: es una lista vacía


@pytest.mark.parametrize('resource', ['showings', 'gallery'])
def test_casa_inexistente_o_invalida(client: TestClient, resource: str) -> None:
    assert client.get(f'/api/branches/cerrada/{resource}').status_code == 404
    assert client.get(f'/api/branches/Foro%00/{resource}').status_code == 422


def test_es_de_solo_lectura(client: TestClient) -> None:
    for method in ('POST', 'PUT', 'PATCH', 'DELETE'):
        assert client.request(method, '/api/menu').status_code == 405


def test_base_apagada_responde_503_sin_detalles(client: TestClient, caplog: pytest.LogCaptureFixture) -> None:
    class BrokenSession:
        def scalars(self, *_args: object) -> None:
            raise OperationalError('SELECT', {}, Exception('password=secreta host=10.0.0.1'))

    app.dependency_overrides[get_session] = lambda: BrokenSession()
    response = client.get('/api/menu', headers={'Origin': 'http://localhost:5173'})
    assert response.status_code == 503
    assert 'secreta' not in response.text
    assert 'OperationalError' in caplog.text  # la causa sí queda en el log del servidor
    # Con CORS también en el error: así el sitio puede leer el 503 y mostrar su respaldo
    assert response.headers['access-control-allow-origin'] == 'http://localhost:5173'
