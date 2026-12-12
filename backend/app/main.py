"""Punto de entrada de la API.

Desarrollo:  uv run fastapi dev app/main.py   →  http://localhost:8000/api/docs
"""

import logging

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import OperationalError

from app.api import content, health
from app.config import get_settings

logger = logging.getLogger(__name__)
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


@app.exception_handler(OperationalError)
def database_unavailable(_request: Request, error: OperationalError) -> JSONResponse:
    """Base apagada o inalcanzable, en CUALQUIER ruta: 503 sin detalles; el detalle va al log."""
    # exc_info explícito: FastAPI ejecuta esta función en otro hilo, donde logger.exception no ve el error
    logger.error('La base de datos no responde', exc_info=error)
    return JSONResponse(
        {'detail': 'Servicio no disponible por el momento'}, status.HTTP_503_SERVICE_UNAVAILABLE
    )


# Todas las rutas cuelgan de /api: así el sitio y la API pueden compartir dominio sin chocar
app.include_router(health.router, prefix='/api')
app.include_router(content.router, prefix='/api')
