"""Pruebas de la configuración: no necesitan base de datos."""

import pytest
from pydantic import ValidationError

from app.config import Settings

URL = 'postgresql+psycopg://usuario:secreta@localhost:5433/base'


def make(environment: str = 'development', **values: object) -> Settings:
    # _env_file=None: ignora backend/.env para que la prueba solo use lo que le damos
    return Settings(_env_file=None, database_url=URL, environment=environment, **values)  # type: ignore[arg-type]


def test_cors_se_parte_por_comas() -> None:
    settings = make(cors_origins='http://localhost:5173, http://localhost:4173/')
    assert settings.cors_origins == ['http://localhost:5173', 'http://localhost:4173']


def test_la_contrasena_no_se_imprime() -> None:
    settings = make()
    assert 'secreta' not in repr(settings)
    assert 'secreta' in settings.database_url.get_secret_value()  # pero sigue disponible a propósito


def test_produccion_rechaza_origenes_inseguros() -> None:
    with pytest.raises(ValidationError, match='https'):
        make(environment='production', cors_origins='http://localhost:5173')


def test_produccion_acepta_https() -> None:
    settings = make(environment='production', cors_origins='https://mientrasespero.mx')
    assert not settings.is_development


def test_falta_database_url(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv('DATABASE_URL', raising=False)
    with pytest.raises(ValidationError, match='database_url'):
        Settings(_env_file=None)  # type: ignore[call-arg]


def test_los_errores_no_muestran_secretos() -> None:
    with pytest.raises(ValidationError) as error:
        make(environment='production', cors_origins='http://localhost:5173')
    assert 'secreta' not in str(error.value)
