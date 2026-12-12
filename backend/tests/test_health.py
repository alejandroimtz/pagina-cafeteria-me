"""Pruebas de /api/health y de CORS. Necesitan PostgreSQL encendido (docker compose up -d)."""

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError

from app.db import get_session
from app.main import app


@pytest.fixture
def client() -> Iterator[TestClient]:
    """Un "navegador falso" que llama a la API sin levantar un servidor de verdad."""
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()  # deja todo como estaba para la siguiente prueba


def test_health_ok_con_base_de_datos(client: TestClient) -> None:
    response = client.get('/api/health')
    assert response.status_code == 200
    assert response.json() == {'status': 'ok', 'database': 'ok'}


def test_health_503_si_la_base_no_responde(client: TestClient) -> None:
    class BrokenSession:
        def execute(self, *_args: object) -> None:
            raise OperationalError('SELECT 1', {}, Exception('conexión rechazada'))

    # dependency_overrides: en vez de la sesión real, la ruta recibe la rota
    app.dependency_overrides[get_session] = lambda: BrokenSession()

    response = client.get('/api/health')
    assert response.status_code == 503
    assert response.json() == {'status': 'error', 'database': 'unreachable'}
    assert 'conexión rechazada' not in response.text  # el detalle técnico NO llega al cliente


def test_cors_permite_al_sitio(client: TestClient) -> None:
    response = client.get('/api/health', headers={'Origin': 'http://localhost:5173'})
    assert response.headers.get('access-control-allow-origin') == 'http://localhost:5173'


def test_cors_rechaza_otros_sitios(client: TestClient) -> None:
    response = client.get('/api/health', headers={'Origin': 'https://sitio-ajeno.example'})
    # La API responde, pero sin el permiso: el NAVEGADOR le oculta la respuesta a ese sitio
    assert 'access-control-allow-origin' not in response.headers


def test_documentacion_disponible_en_desarrollo(client: TestClient) -> None:
    assert client.get('/api/docs').status_code == 200
