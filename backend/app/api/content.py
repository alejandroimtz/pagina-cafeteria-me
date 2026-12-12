"""Contenido público del sitio, de SOLO LECTURA. Escribir llegará con el panel (sprints 4 y 5)."""

from fastapi import APIRouter, status
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.api.deps import BranchDep, SessionDep
from app.clock import today_in
from app.models import Branch, GalleryPhoto, MenuCategory, MenuGroup, Showing
from app.schemas.branch import BranchOut, GalleryOut
from app.schemas.cartelera import ShowingOut, showing_out
from app.schemas.menu import MenuCategoryOut

router = APIRouter(tags=['Contenido'])

NOT_FOUND = {status.HTTP_404_NOT_FOUND: {'description': 'Esa casa no existe'}}


@router.get('/branches', summary='Las casas, con dirección y horarios')
def list_branches(session: SessionDep) -> list[BranchOut]:
    query = select(Branch).options(selectinload(Branch.schedule)).order_by(Branch.id)
    return [BranchOut.from_model(branch) for branch in session.scalars(query)]


@router.get('/menu', summary='El menú completo (es el mismo en las dos casas)')
def get_menu(session: SessionDep) -> list[MenuCategoryOut]:
    # selectinload: trae TODOS los grupos en una consulta y TODOS los productos en otra.
    # Sin él, SQLAlchemy haría una consulta por cada categoría y por cada grupo ("problema N+1").
    query = (
        select(MenuCategory)
        .options(selectinload(MenuCategory.groups).selectinload(MenuGroup.items))
        .order_by(MenuCategory.position, MenuCategory.id)
    )
    return [MenuCategoryOut.from_model(category) for category in session.scalars(query)]


@router.get('/branches/{slug}/showings', summary='Cartelera: de hoy en adelante', responses=NOT_FOUND)
def list_showings(branch: BranchDep, session: SessionDep) -> list[ShowingOut]:
    query = (
        select(Showing)
        .where(Showing.branch_id == branch.id, Showing.date >= today_in(branch.time_zone))
        # Las que no tienen hora van al final de su día, igual que en el sitio
        .order_by(Showing.date, Showing.time.nulls_last(), Showing.id)
    )
    return [showing_out(showing) for showing in session.scalars(query)]


@router.get('/branches/{slug}/gallery', summary='Fotos de una casa', responses=NOT_FOUND)
def get_gallery(branch: BranchDep, session: SessionDep) -> GalleryOut:
    query = (
        select(GalleryPhoto)
        .where(GalleryPhoto.branch_id == branch.id)
        .order_by(GalleryPhoto.position, GalleryPhoto.id)
    )
    return GalleryOut.from_models(branch, list(session.scalars(query)))
