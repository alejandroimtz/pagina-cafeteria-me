"""Dependencias que comparten las rutas."""

from typing import Annotated

from fastapi import Depends, HTTPException, Path, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_session
from app.models import Branch
from app.models.branch import SLUG_PATTERN

# Atajo: en las rutas basta con escribir `session: SessionDep`
SessionDep = Annotated[Session, Depends(get_session)]


def branch_from_path(
    # El formato se valida ANTES de consultar: un texto extraño recibe 422 y no llega a la base
    slug: Annotated[str, Path(max_length=40, pattern=SLUG_PATTERN, examples=['foro'])],
    session: SessionDep,
) -> Branch:
    """Busca la casa de la URL; si no existe, responde 404 y la ruta ni siquiera se ejecuta."""
    branch = session.scalars(select(Branch).where(Branch.slug == slug)).one_or_none()
    if branch is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, 'Esa casa no existe')
    return branch


BranchDep = Annotated[Branch, Depends(branch_from_path)]
