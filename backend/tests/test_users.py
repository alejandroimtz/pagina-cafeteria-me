"""Pruebas de usuarios y contraseñas."""

import unicodedata
from collections.abc import Iterator
from contextlib import contextmanager
from typing import Any

import pytest
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app import manage, security
from app.models import User
from app.security import hash_password, needs_rehash, password_problem, verify_password
from app.users import UserError, create_user, find_user, set_password

GOOD = 'tres tazas de olla'


def make_user(db: Session, **changes: Any) -> User:
    values: dict[str, Any] = {
        'username': 'ana',
        'full_name': 'Ana López',
        'role': 'employee',
        'password': GOOD,
        'temporary': False,
    }
    user = create_user(db, **(values | changes))
    db.flush()
    return user


# ---------- hash ----------
def test_el_hash_no_contiene_la_contrasena_y_nunca_se_repite() -> None:
    first, second = hash_password(GOOD), hash_password(GOOD)
    assert GOOD not in first
    assert first.startswith('$argon2id$')
    assert first != second  # la sal es distinta
    assert verify_password(GOOD, first) and verify_password(GOOD, second)


def test_rechaza_contrasena_equivocada_usuario_inexistente_y_hash_danado() -> None:
    assert not verify_password('otra cosa larga', hash_password(GOOD))
    assert not verify_password(GOOD, None)
    assert not verify_password('relleno-sin-usuario', None)  # ni acertando al hash de relleno
    assert not verify_password(GOOD, 'esto no es un hash')
    assert not verify_password('x' * 10_000, hash_password(GOOD))


def test_sin_usuario_tambien_calcula_el_hash(monkeypatch: pytest.MonkeyPatch) -> None:
    checked: list[str] = []

    class SpyHasher:
        def verify(self, password_hash: str, _password: str) -> bool:
            checked.append(password_hash)
            return True

    monkeypatch.setattr(security, '_hasher', SpyHasher())
    assert not verify_password(GOOD, None)
    assert len(checked) == 1  # hizo el trabajo: el tiempo de respuesta no delata que no existe


def test_la_enie_funciona_en_cualquier_teclado() -> None:
    composed = unicodedata.normalize('NFC', 'mañana en la terraza')
    decomposed = unicodedata.normalize('NFD', composed)
    assert composed != decomposed
    assert verify_password(decomposed, hash_password(composed))


def test_detecta_hashes_viejos() -> None:
    from argon2 import PasswordHasher

    assert not needs_rehash(hash_password(GOOD))
    assert needs_rehash(PasswordHasher(time_cost=1, memory_cost=8192).hash(GOOD))


# ---------- reglas ----------
@pytest.mark.parametrize(
    'password',
    [
        'corta',
        'x' * 129,
        'abababababab',
        '123456789012',
        'Contraseña2026!',
        'MientrasEspero2026',
        'la clave de ana es esta',  # contiene el usuario
    ],
)
def test_contrasenas_rechazadas(password: str) -> None:
    assert password_problem(password, 'ana') is not None


def test_acepta_frases_sin_exigir_simbolos() -> None:
    assert password_problem(GOOD, 'ana') is None


# ---------- usuarios ----------
def test_crear_usuario_normaliza_y_guarda_solo_el_hash(db: Session) -> None:
    user = make_user(db, username='  Ana.Lopez ', full_name=' Ana   López ')
    assert (user.username, user.full_name) == ('ana.lopez', 'Ana López')
    assert user.is_active
    assert GOOD not in user.password_hash
    assert 'argon2' not in repr(user)
    assert find_user(db, 'ANA.LOPEZ') is user


@pytest.mark.parametrize(
    'changes',
    [{'username': 'ana lópez'}, {'username': '.ana'}, {'username': 'a' * 41}, {'full_name': '  '}]
    + [{'role': 'admin'}, {'password': 'corta'}],
)
def test_datos_invalidos(db: Session, changes: dict[str, Any]) -> None:
    with pytest.raises(UserError):
        make_user(db, **changes)


def test_usuario_repetido_aunque_cambien_las_mayusculas(db: Session) -> None:
    make_user(db)
    with pytest.raises(UserError, match='Ya existe'):
        make_user(db, username='ANA')


def test_contrasena_temporal_obliga_a_cambiarla(db: Session) -> None:
    user = make_user(db, temporary=True)
    assert user.must_change_password
    set_password(user, 'otra frase bien larga', temporary=False)
    assert not user.must_change_password
    assert not verify_password(GOOD, user.password_hash)


@pytest.mark.parametrize(
    ('column', 'value', 'constraint'),
    [
        ('password_hash', 'secreta-sin-hash', 'password_is_hashed'),
        ('role', 'admin', 'ck_users_role'),
        ('username', 'Ana', 'username_format'),
    ],
)
def test_la_base_tambien_lo_rechaza(db: Session, column: str, value: str, constraint: str) -> None:
    user = make_user(db)
    setattr(user, column, value)
    with pytest.raises(IntegrityError, match=constraint):
        db.flush()


# ---------- terminal ----------
@pytest.fixture
def terminal(db: Session, monkeypatch: pytest.MonkeyPatch) -> Any:
    """Ejecuta app.manage contra la base de pruebas, "tecleando" las respuestas."""

    @contextmanager
    def begin() -> Iterator[Session]:
        yield db
        db.flush()

    def run(command: str, answers: tuple[str, ...] = (), passwords: tuple[str, ...] = ()) -> None:
        typed, secret = iter(answers), iter(passwords)
        monkeypatch.setattr('builtins.input', lambda _prompt: next(typed))
        monkeypatch.setattr(manage, 'getpass', lambda _prompt: next(secret))
        manage.main([command])

    monkeypatch.setattr(manage.SessionLocal, 'begin', begin)
    return run


def test_terminal_crea_dueno_y_restablece(
    db: Session, terminal: Any, capsys: pytest.CaptureFixture[str]
) -> None:
    terminal('create-owner', ('Jefa', 'La Jefa'), (GOOD, GOOD))
    user = find_user(db, 'jefa')
    assert user is not None
    assert user.role == 'owner' and not user.must_change_password

    terminal('reset-password', ('jefa',), ('otra frase bien larga',) * 2)
    assert user.must_change_password

    terminal('list-users')
    output = capsys.readouterr().out
    assert 'La Jefa' in output
    assert GOOD not in output and 'argon2' not in output


def test_terminal_rechaza_si_no_coinciden(db: Session, terminal: Any) -> None:
    with pytest.raises(SystemExit, match='no coinciden'):
        terminal('create-owner', ('jefa', 'La Jefa'), (GOOD, 'otra frase bien larga'))
    assert find_user(db, 'jefa') is None
