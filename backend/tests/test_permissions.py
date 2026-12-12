"""Pruebas de permisos y de administración de cuentas."""

import re
import threading
from collections.abc import Iterator
from typing import Any

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Engine, delete, select
from sqlalchemy.orm import Session

from app.db import get_session
from app.main import app
from app.models import User
from app.security import password_problem, temporary_password
from app.users import UserError, create_user, find_user, update_user

GOOD = 'tres tazas de olla'
NEW = 'otra frase bien larga'

# Lo ÚNICO que se puede usar sin sesión. Agregar algo aquí debe ser una decisión consciente.
PUBLIC = {
    ('get', '/api/health'),
    ('get', '/api/branches'),
    ('get', '/api/menu'),
    ('get', '/api/branches/{slug}/showings'),
    ('get', '/api/branches/{slug}/gallery'),
    ('post', '/api/auth/login'),
    ('post', '/api/auth/logout'),
}


def add_user(db: Session, username: str, role: str, *, temporary: bool = False) -> User:
    return create_user(
        db, username=username, full_name=username.title(), role=role, password=GOOD, temporary=temporary
    )


@pytest.fixture
def api(db: Session) -> Iterator[None]:
    add_user(db, 'jefa', 'owner')
    add_user(db, 'ana', 'employee')
    add_user(db, 'nuevo', 'employee', temporary=True)
    db.commit()
    app.dependency_overrides[get_session] = lambda: db
    yield
    app.dependency_overrides.clear()


def client_for(username: str, password: str = GOOD) -> TestClient:
    client = TestClient(app)
    response = client.post('/api/auth/login', json={'username': username, 'password': password})
    assert response.status_code == 200
    return client


@pytest.fixture
def owner(api: None) -> TestClient:
    return client_for('jefa')


def all_routes() -> list[tuple[str, str]]:
    return [(method, path) for path, methods in app.openapi()['paths'].items() for method in methods]


# ---------- quién puede qué ----------
def test_toda_ruta_que_no_sea_publica_exige_sesion(api: None) -> None:
    """Recorre TODAS las rutas de la API: si mañana alguien agrega una sin proteger, esto falla."""
    routes = all_routes()
    assert set(routes) >= PUBLIC
    for method, path in set(routes) - PUBLIC:
        url = re.sub(r'\{.+?\}', 'ana', path)
        assert TestClient(app).request(method, url, json={}).status_code == 401, (method, path)


def test_un_empleado_no_administra_cuentas(api: None, db: Session) -> None:
    client = client_for('ana')
    routes = [(method, path) for method, path in all_routes() if path.startswith('/api/users')]
    assert len(routes) == 4
    for method, path in routes:
        for target in ('jefa', 'nadie'):  # 403 también si no existe: no se filtra quién está registrado
            url = path.replace('{username}', target)
            body = {'username': 'x', 'fullName': 'X', 'role': 'owner'}
            assert client.request(method, url, json=body).status_code == 403, (method, path)
    # Ni siquiera puede subirse el rol a sí mismo
    assert client.patch('/api/users/ana', json={'role': 'owner'}).status_code == 403
    ana = find_user(db, 'ana')
    assert ana is not None and ana.role == 'employee'


def test_contrasena_temporal_solo_deja_cambiarla(api: None, db: Session) -> None:
    nuevo = find_user(db, 'nuevo')
    assert nuevo is not None
    nuevo.role = 'owner'
    db.commit()
    client = client_for('nuevo')
    blocked = client.get('/api/users')
    assert blocked.status_code == 403
    assert 'contraseña temporal' in blocked.json()['detail']
    assert client.get('/api/auth/me').json()['mustChangePassword'] is True

    client.post('/api/auth/password', json={'currentPassword': GOOD, 'newPassword': NEW})
    assert client.get('/api/users').status_code == 200


# ---------- administrar ----------
def test_lista_sin_datos_secretos(owner: TestClient) -> None:
    response = owner.get('/api/users')
    assert [user['username'] for user in response.json()] == ['ana', 'jefa', 'nuevo']
    assert 'argon2' not in response.text and 'hash' not in response.text.lower()
    assert response.headers['cache-control'] == 'no-store'


def test_crear_cuenta_y_entrar_con_la_temporal(owner: TestClient) -> None:
    data = {'username': 'Luis', 'fullName': 'Luis Pérez', 'role': 'employee'}
    response = owner.post('/api/users', json=data)
    assert response.status_code == 201
    body = response.json()
    assert body['user']['username'] == 'luis' and body['user']['mustChangePassword'] is True
    client_for('luis', body['temporaryPassword'])
    assert owner.post('/api/users', json=data).status_code == 400  # repetido


@pytest.mark.parametrize(
    ('changes', 'code'), [({'username': 'a b'}, 400), ({'fullName': ' '}, 400), ({'role': 'admin'}, 422)]
)
def test_crear_con_datos_invalidos(owner: TestClient, changes: dict[str, Any], code: int) -> None:
    data = {'username': 'luis', 'fullName': 'Luis', 'role': 'employee'} | changes
    assert owner.post('/api/users', json=data).status_code == code


def test_desactivar_saca_de_inmediato_y_reactivar_no_revive_la_sesion(owner: TestClient) -> None:
    ana = client_for('ana')
    assert owner.patch('/api/users/ana', json={'isActive': False}).json()['isActive'] is False
    assert ana.get('/api/auth/me').status_code == 401
    response = owner.patch('/api/users/ana', json={'isActive': True, 'fullName': 'Ana  L.'})
    assert response.json()['fullName'] == 'Ana L.' and response.json()['role'] == 'employee'
    assert ana.get('/api/auth/me').status_code == 401
    client_for('ana')


def test_quitar_el_rol_aplica_en_la_siguiente_peticion(owner: TestClient) -> None:
    owner.patch('/api/users/ana', json={'role': 'owner'})
    ana = client_for('ana')
    assert ana.get('/api/users').status_code == 200
    owner.patch('/api/users/ana', json={'role': 'employee'})
    assert ana.get('/api/users').status_code == 403


def test_restablecer_contrasena(owner: TestClient) -> None:
    ana = client_for('ana')
    response = owner.post('/api/users/ana/reset-password')
    assert response.json()['user']['mustChangePassword'] is True
    assert ana.get('/api/auth/me').status_code == 401
    client_for('ana', response.json()['temporaryPassword'])


def test_el_dueno_no_se_deja_fuera_a_si_mismo(owner: TestClient) -> None:
    owner.patch('/api/users/ana', json={'role': 'owner'})  # aunque haya otro dueño
    assert owner.patch('/api/users/jefa', json={'isActive': False}).status_code == 400
    assert owner.patch('/api/users/jefa', json={'role': 'employee'}).status_code == 400
    assert owner.post('/api/users/jefa/reset-password').status_code == 400
    assert owner.patch('/api/users/jefa', json={'fullName': 'La Jefa'}).status_code == 200


def test_usuario_inexistente(owner: TestClient) -> None:
    assert owner.patch('/api/users/nadie', json={}).status_code == 404
    assert owner.post('/api/users/nadie/reset-password').status_code == 404


def test_contrasenas_temporales_cumplen_las_reglas() -> None:
    passwords = {temporary_password() for _ in range(200)}
    assert len(passwords) == 200
    assert all(password_problem(password, 'usuario') is None for password in passwords)


def test_dos_duenos_no_se_quitan_el_rol_a_la_vez(migrated_engine: Engine) -> None:
    """Con conexiones de verdad, porque el bloqueo entre transacciones no se puede simular."""
    with Session(migrated_engine) as session:
        add_user(session, 'uno', 'owner')
        add_user(session, 'dos', 'owner')
        session.commit()

    ready = threading.Barrier(2)
    results: list[str] = []

    def demote(actor: str, target: str) -> None:
        with Session(migrated_engine) as session:
            by, user = find_user(session, actor), find_user(session, target)
            assert by is not None and user is not None
            ready.wait()
            try:
                update_user(session, user, changed_by=by, role='employee')
                session.commit()
                results.append('ok')
            except UserError:
                results.append('rechazado')

    try:
        threads = [threading.Thread(target=demote, args=pair) for pair in (('uno', 'dos'), ('dos', 'uno'))]
        for thread in threads:
            thread.start()
        for thread in threads:
            thread.join(timeout=10)
        assert sorted(results) == ['ok', 'rechazado']
        with Session(migrated_engine) as session:
            assert len(session.scalars(select(User).where(User.role == 'owner')).all()) == 1
    finally:
        with Session(migrated_engine) as session:
            session.execute(delete(User))
            session.commit()
