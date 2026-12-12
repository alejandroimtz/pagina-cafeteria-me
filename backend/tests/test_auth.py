"""Pruebas de inicio de sesión, cookie, límite de intentos y CSRF."""

import datetime as dt
from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from httpx import Response
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api import auth as auth_api
from app.api import deps
from app.auth import MAX_PER_IP, MAX_PER_USER, MAX_PER_USER_AND_IP, WINDOW
from app.config import Settings
from app.db import get_session
from app.main import app
from app.models import LoginAttempt, User, UserSession
from app.users import create_user

GOOD = 'tres tazas de olla'
NEW = 'otra frase bien larga'


@pytest.fixture
def user(db: Session) -> User:
    user = create_user(
        db, username='ana', full_name='Ana López', role='employee', password=GOOD, temporary=True
    )
    db.commit()
    return user


@pytest.fixture
def client(db: Session, user: User) -> Iterator[TestClient]:
    app.dependency_overrides[get_session] = lambda: db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def login(client: TestClient, password: str = GOOD, username: str = 'ana') -> Response:
    return client.post('/api/auth/login', json={'username': username, 'password': password})


def other_ip(ip: str) -> TestClient:
    return TestClient(app, client=(ip, 50000))


def count(db: Session, model: type[UserSession] | type[LoginAttempt]) -> int:
    return db.scalar(select(func.count()).select_from(model)) or 0


# ---------- entrar y salir ----------
def test_entrar_y_salir(client: TestClient, db: Session) -> None:
    assert client.get('/api/auth/me').status_code == 401

    response = login(client, username=' Ana ')
    assert response.status_code == 200
    assert response.json() == {
        'username': 'ana',
        'fullName': 'Ana López',
        'role': 'employee',
        'mustChangePassword': True,
    }
    assert response.headers['cache-control'] == 'no-store'
    assert client.get('/api/auth/me').json() == response.json()

    stolen = client.cookies['sesion']
    assert client.post('/api/auth/logout').status_code == 204
    assert 'sesion' not in client.cookies
    # La sesión murió en el servidor: ni con una copia de la cookie se puede volver
    assert client.get('/api/auth/me', headers={'Cookie': f'sesion={stolen}'}).status_code == 401
    assert client.post('/api/auth/logout').status_code == 204  # repetirlo no es un error


def test_la_cookie_es_segura_y_la_base_no_guarda_el_token(client: TestClient, db: Session) -> None:
    cookie = login(client).headers['set-cookie'].lower()
    assert 'httponly' in cookie and 'samesite=strict' in cookie and 'path=/' in cookie
    assert 'secure' not in cookie  # en desarrollo no hay HTTPS
    assert db.scalars(select(UserSession)).one().token_hash != client.cookies['sesion']


def test_en_produccion_la_cookie_exige_https(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    production = Settings(_env_file=None, database_url='postgresql://x', environment='production')  # type: ignore[arg-type]
    for module in (auth_api, deps):
        monkeypatch.setattr(module, 'get_settings', lambda: production)
    cookie = login(client).headers['set-cookie']
    assert cookie.startswith('__Host-sesion=')
    assert 'Secure' in cookie and 'Domain' not in cookie


def test_mismo_mensaje_para_todos_los_motivos(client: TestClient, db: Session, user: User) -> None:
    wrong = login(client, 'no es esta clave')
    missing = login(client, GOOD, 'nadie')
    user.is_active = False
    db.commit()
    inactive = login(client)
    assert {r.status_code for r in (wrong, missing, inactive)} == {401}
    assert wrong.json() == missing.json() == inactive.json()


def test_desactivar_la_cuenta_corta_la_sesion_abierta(client: TestClient, db: Session, user: User) -> None:
    login(client)
    user.is_active = False
    db.commit()
    assert client.get('/api/auth/me').status_code == 401


def test_sesion_vencida(client: TestClient, db: Session) -> None:
    login(client)
    db.scalars(select(UserSession)).one().expires_at = dt.datetime.now(dt.UTC) - dt.timedelta(seconds=1)
    db.commit()
    assert client.get('/api/auth/me').status_code == 401


def test_entrar_otra_vez_cambia_el_token(client: TestClient, db: Session) -> None:
    login(client)
    first = client.cookies['sesion']
    login(client)
    assert client.cookies['sesion'] != first
    assert count(db, UserSession) == 1


# ---------- límite de intentos ----------
def test_bloquea_tras_varios_fallos_aunque_luego_acierte(client: TestClient, db: Session) -> None:
    for _ in range(MAX_PER_USER_AND_IP):
        assert login(client, 'no es esta clave').status_code == 401
    blocked = login(client)  # la contraseña correcta
    assert blocked.status_code == 429
    assert blocked.headers['retry-after'] == '900'
    assert count(db, LoginAttempt) == MAX_PER_USER_AND_IP  # insistir no alarga el bloqueo
    assert login(other_ip('10.0.0.2')).status_code == 200  # desde otra red, Ana sí puede entrar


def test_el_bloqueo_termina_al_pasar_la_ventana(client: TestClient, db: Session) -> None:
    for _ in range(MAX_PER_USER_AND_IP):
        login(client, 'no es esta clave')
    for attempt in db.scalars(select(LoginAttempt)):
        attempt.created_at -= WINDOW
    db.commit()
    assert login(client).status_code == 200


def test_acertar_reinicia_la_cuenta(client: TestClient, db: Session) -> None:
    for _ in range(MAX_PER_USER_AND_IP - 1):
        login(client, 'no es esta clave')
    assert login(client).status_code == 200
    assert count(db, LoginAttempt) == 0


def test_limite_por_red_con_muchas_cuentas(client: TestClient) -> None:
    for number in range(MAX_PER_IP):
        assert login(client, GOOD, f'persona{number}').status_code == 401
    assert login(client).status_code == 429


def test_limite_por_cuenta_desde_muchas_redes(client: TestClient) -> None:
    for number in range(MAX_PER_USER):
        assert login(other_ip(f'10.0.1.{number}'), 'no es esta clave').status_code == 401
    assert login(other_ip('10.0.2.1')).status_code == 429


# ---------- cambiar contraseña ----------
def test_cambiar_contrasena_cierra_las_demas_sesiones(client: TestClient) -> None:
    phone = other_ip('10.0.0.3')
    login(phone)
    login(client)
    response = client.post('/api/auth/password', json={'currentPassword': GOOD, 'newPassword': NEW})
    assert response.status_code == 200
    assert response.json()['mustChangePassword'] is False
    assert client.get('/api/auth/me').status_code == 200  # este navegador sigue dentro
    assert phone.get('/api/auth/me').status_code == 401  # el otro no
    assert login(phone, GOOD).status_code == 401
    assert login(phone, NEW).status_code == 200


@pytest.mark.parametrize(
    ('current', 'new'),
    [('no es esta clave', NEW), (GOOD, GOOD), (GOOD, 'corta'), (GOOD, 'ana y su cafecito')],
)
def test_cambios_de_contrasena_rechazados(client: TestClient, current: str, new: str) -> None:
    login(client)
    response = client.post('/api/auth/password', json={'currentPassword': current, 'newPassword': new})
    assert response.status_code == 400
    assert login(client).status_code == 200  # sigue siendo la de antes


def test_cambiar_contrasena_exige_sesion_y_limita_intentos(client: TestClient) -> None:
    body = {'currentPassword': 'no es esta clave', 'newPassword': NEW}
    assert client.post('/api/auth/password', json=body).status_code == 401
    login(client)
    codes = [client.post('/api/auth/password', json=body).status_code for _ in range(6)]
    assert codes == [400] * 5 + [429]


# ---------- peticiones de otros sitios y fugas ----------
@pytest.mark.parametrize(
    ('origin', 'code'),
    [
        ('http://localhost:5173', 200),  # el sitio (CORS_ORIGINS)
        ('http://testserver', 200),  # el propio dominio de la API
        ('https://sitio-ajeno.example', 403),
        ('http://localhost:5173.ajeno.example', 403),
        ('null', 403),
    ],
)
def test_solo_se_escribe_desde_el_propio_sitio(client: TestClient, origin: str, code: int) -> None:
    body = {'username': 'ana', 'password': GOOD}
    assert client.post('/api/auth/login', json=body, headers={'Origin': origin}).status_code == code


def test_el_error_422_no_repite_la_contrasena(client: TestClient) -> None:
    response = client.post('/api/auth/login', json={'username': 'ana', 'password': 'secreta' * 100})
    assert response.status_code == 422
    assert 'secreta' not in response.text


def test_caracteres_invalidos_no_tiran_el_servidor(client: TestClient) -> None:
    headers = {'Content-Type': 'application/json'}
    nul = b'{"username": "a\\u0000b", "password": "x"}'
    broken = b'{"username": "ana", "password": "\\ud800"}'
    assert client.post('/api/auth/login', content=nul, headers=headers).status_code == 401
    assert client.post('/api/auth/login', content=broken, headers=headers).status_code == 422
