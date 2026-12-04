"""Punto de entrada de la API.

Desarrollo:  uv run fastapi dev app/main.py   →  http://localhost:8000/api/docs
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import health
from app.config import get_settings

settings = get_settings()

app = FastAPI(
    title='API de Mientras Espero',
    version='0.1.0',
    # Documentación interactiva SOLO en desarrollo: en producción no hace falta anunciarle
    # a cualquiera qué rutas existen y qué reciben.
    docs_url='/api/docs' if settings.is_development else None,
    openapi_url='/api/openapi.json' if settings.is_development else None,
    redoc_url=None,
)

# CORS: el navegador solo deja que una página llame a la API si su origen está en esta lista.
# Lista cerrada (nunca "*") y, por ahora, solo lectura: los métodos para escribir
# llegarán en el sprint 4, junto con el inicio de sesión.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=['GET'],
    allow_credentials=False,
)

# Todas las rutas cuelgan de /api: así el sitio y la API pueden compartir dominio sin chocar
app.include_router(health.router, prefix='/api')
