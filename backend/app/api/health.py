"""GET /api/health: ¿la API está viva y alcanza la base de datos?

Lo usarán el hosting (para saber si reiniciar el servidor) y nosotros (para diagnosticar).
"""

import logging
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Response, status
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.db import get_session

logger = logging.getLogger(__name__)
router = APIRouter(tags=['Salud'])


class HealthResponse(BaseModel):
    """Forma EXACTA de la respuesta. FastAPI la valida y la muestra en /api/docs."""

    status: Literal['ok', 'error']
    database: Literal['ok', 'unreachable']


@router.get(
    '/health',
    summary='Estado de la API y de la base de datos',
    responses={status.HTTP_503_SERVICE_UNAVAILABLE: {'model': HealthResponse}},
)
def health(session: Annotated[Session, Depends(get_session)], response: Response) -> HealthResponse:
    try:
        session.execute(text('SELECT 1'))  # la consulta más pequeña posible
    except SQLAlchemyError:
        # El detalle técnico va al LOG del servidor; al cliente solo "unreachable".
        # Nunca se manda el error crudo: podría revelar usuario, host o versión de la base.
        logger.exception('La base de datos no responde')
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return HealthResponse(status='error', database='unreachable')
    return HealthResponse(status='ok', database='ok')
