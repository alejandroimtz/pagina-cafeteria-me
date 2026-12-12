"""Configuración de la API, leída de las variables de entorno (o de backend/.env).

pydantic-settings VALIDA los valores al arrancar: si falta DATABASE_URL o un valor no
tiene la forma correcta, la API no inicia y dice exactamente qué está mal.
"""

from functools import lru_cache
from pathlib import Path
from typing import Annotated, Literal, Self

from pydantic import SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

# backend/.env, sin importar desde qué carpeta se ejecute el comando
ENV_FILE = Path(__file__).resolve().parent.parent / '.env'


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=ENV_FILE,
        env_file_encoding='utf-8',
        extra='ignore',
        # Si un valor es inválido, el error dice QUÉ campo falló, pero no copia los valores
        # recibidos: entre ellos vienen la contraseña y DATABASE_URL, y los errores terminan en logs.
        hide_input_in_errors=True,
    )

    # Sin valor por defecto, a propósito: si en el servidor se olvida ponerla, la API no arranca.
    # Con 'development' por defecto arrancaría insegura (cookie sin HTTPS, /docs públicos) y sin avisar.
    environment: Literal['development', 'production']

    # SecretStr: si alguien imprime la configuración (en un log, en un error), sale "**********"
    # en lugar de la contraseña. Para usarla hay que pedirla a propósito: .get_secret_value()
    database_url: SecretStr

    # NoDecode: llega como texto "a,b" y lo partimos nosotros (por defecto esperaría JSON)
    cors_origins: Annotated[list[str], NoDecode] = []

    @field_validator('cors_origins', mode='before')
    @classmethod
    def split_by_comma(cls, value: object) -> object:
        if isinstance(value, str):
            return [origin.strip().rstrip('/') for origin in value.split(',') if origin.strip()]
        return value

    @model_validator(mode='after')
    def production_must_use_https(self) -> Self:
        # En producción, un origen http:// o localhost en CORS sería un descuido peligroso
        if self.environment == 'production':
            unsafe = [o for o in self.cors_origins if not o.startswith('https://') or 'localhost' in o]
            if unsafe:
                raise ValueError(f'En producción CORS_ORIGINS solo acepta https:// reales; revisa: {unsafe}')
        return self

    @property
    def is_development(self) -> bool:
        return self.environment == 'development'


@lru_cache  # se lee UNA vez; las siguientes llamadas devuelven el mismo objeto
def get_settings() -> Settings:
    return Settings()  # type: ignore[call-arg]  (los valores vienen del entorno, no de argumentos)
