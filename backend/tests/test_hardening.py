"""Ataques que no se ven en el uso normal: peticiones simultáneas, IPv6 y configuración olvidada."""

from collections.abc import Iterator

import pytest
from pydantic import ValidationError
from sqlalchemy import Engine, delete, func, select
from sqlalchemy.orm import Session

import app.auth
from app.auth import TooManyAttempts, check_credentials, network_of, open_session
from app.config import Settings
from app.models import LoginAttempt, User, UserSession
from app.users import create_user, set_password, update_user

OLD = 'tres tazas de olla'
NEW = 'otra frase bien larga'


@pytest.fixture
def ana(migrated_engine: Engine) -> Iterator[int]:
    """Usuario guardado DE VERDAD: estas pruebas usan dos conexiones, y no verían una transacción ajena."""
    with Session(migrated_engine) as session:
        user = create_user(
            session, username='ana', full_name='Ana', role='employee', password=OLD, temporary=False
        )
        session.commit()
        user_id = user.id
    yield user_id
    with Session(migrated_engine) as session:
        session.execute(delete(User).where(User.id == user_id))
        session.execute(delete(LoginAttempt))
        session.commit()


def test_no_se_entra_con_la_contrasena_vieja_mientras_se_cambia(
    migrated_engine: Engine, ana: int, monkeypatch: pytest.MonkeyPatch
) -> None:
    """El peor instante: la cambian justo después de comprobarla y antes de abrir la sesión."""
    real_verify = app.auth.verify_password

    def verify_and_then_reset(password: str, password_hash: str | None) -> bool:
        result = real_verify(password, password_hash)
        with Session(migrated_engine) as other:
            set_password(other.get_one(User, ana), NEW, temporary=True)
            other.commit()
        return result

    monkeypatch.setattr(app.auth, 'verify_password', verify_and_then_reset)
    with Session(migrated_engine) as session:
        assert check_credentials(session, 'ana', OLD, '1.1.1.1') is None


def test_cambiar_la_contrasena_cierra_una_sesion_recien_abierta(migrated_engine: Engine, ana: int) -> None:
    with Session(migrated_engine) as owner, Session(migrated_engine) as thief:
        target = owner.get_one(User, ana)
        assert target.sessions == []  # el dueño ya miró la lista: estaba vacía
        open_session(thief, thief.get_one(User, ana))
        thief.commit()
        set_password(target, NEW, temporary=True)
        owner.commit()
        assert owner.scalar(select(func.count()).select_from(UserSession)) == 0


def test_reactivar_no_revive_sesiones(db: Session) -> None:
    boss, ana = (
        create_user(db, username=name, full_name=name, role='owner', password=OLD, temporary=False)
        for name in ('jefa', 'ana')
    )
    ana.is_active = False
    open_session(db, ana)  # se coló mientras la desactivaban
    db.commit()
    update_user(db, ana, changed_by=boss, is_active=True)
    db.commit()
    assert db.scalar(select(func.count()).select_from(UserSession)) == 0


@pytest.mark.parametrize(
    ('ip', 'network'),
    [
        ('203.0.113.7', '203.0.113.7'),
        ('::ffff:203.0.113.7', '203.0.113.7'),  # la misma IPv4, escrita como IPv6
        ('2001:db8:1:2:aaaa::1', '2001:db8:1:2::/64'),
        ('fe80::1%eth0', 'fe80::/64'),
        ('::1', '::/64'),
        ('testclient', 'testclient'),
    ],
)
def test_red_de_una_ip(ip: str, network: str) -> None:
    assert network_of(ip) == network


def test_cambiar_de_direccion_ipv6_no_evita_el_limite(db: Session) -> None:
    for number in range(app.auth.MAX_PER_IP):
        check_credentials(db, f'cuenta{number}', 'mala', f'2001:db8:1:2::{number:x}')
    with pytest.raises(TooManyAttempts):
        check_credentials(db, 'otra', 'mala', '2001:db8:1:2:ffff::1')


def test_sin_environment_no_arranca(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv('ENVIRONMENT', raising=False)
    with pytest.raises(ValidationError, match='environment'):
        Settings(_env_file=None, database_url='postgresql://x')  # type: ignore[arg-type, call-arg]
