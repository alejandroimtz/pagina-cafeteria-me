"""Modelos de la base de datos.

Importarlos todos aquí hace que Base.metadata conozca TODAS las tablas en cuanto alguien
importe `app.models` (Alembic lo necesita para comparar modelos contra la base).
"""

from app.models.base import Base
from app.models.branch import Branch, ScheduleSlot
from app.models.cartelera import Showing
from app.models.gallery import GalleryPhoto
from app.models.menu import MenuCategory, MenuGroup, MenuItem
from app.models.session import LoginAttempt, UserSession
from app.models.user import User

__all__ = [
    'Base',
    'Branch',
    'GalleryPhoto',
    'LoginAttempt',
    'MenuCategory',
    'MenuGroup',
    'MenuItem',
    'ScheduleSlot',
    'Showing',
    'User',
    'UserSession',
]
