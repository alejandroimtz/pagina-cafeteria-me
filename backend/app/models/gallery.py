"""Fotos de la galería de cada casa (GalleryPhoto en src/data/gallery.ts)."""

from sqlalchemy import ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, Positioned, Timestamps
from app.models.branch import Branch


class GalleryPhoto(Positioned, Timestamps, Base):
    __tablename__ = 'gallery_photos'

    id: Mapped[int] = mapped_column(primary_key=True)
    branch_id: Mapped[int] = mapped_column(ForeignKey('branches.id', ondelete='RESTRICT'), index=True)
    # Nombre base del archivo ("barra"); el sitio le agrega tamaño y formato (barra-480.webp).
    # En el sprint 6 apuntará a la foto que suban al panel.
    image_name: Mapped[str] = mapped_column(String(120))
    title: Mapped[str] = mapped_column(String(80))  # la ficha bajo la foto
    alt: Mapped[str] = mapped_column(String(300))  # obligatorio: accesibilidad y SEO

    branch: Mapped[Branch] = relationship()

    # La misma foto no puede aparecer dos veces en la galería de una casa
    __table_args__ = (UniqueConstraint('branch_id', 'image_name'),)
