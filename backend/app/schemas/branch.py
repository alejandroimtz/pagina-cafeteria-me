"""Casas (Branch en src/types/business.ts) y su galería (GalleryData en src/data/gallery.ts)."""

from app.models import Branch, GalleryPhoto
from app.schemas.base import ApiModel, ClockTime


class AddressOut(ApiModel):
    street: str
    neighborhood: str
    postal_code: str
    city: str
    state: str
    country: str


class GeoOut(ApiModel):
    latitude: float
    longitude: float


class DayScheduleOut(ApiModel):
    days: list[int]
    label: str
    opens: ClockTime
    closes: ClockTime


class OpeningHoursOut(ApiModel):
    time_zone: str
    schedule: list[DayScheduleOut]


class BranchOut(ApiModel):
    id: str  # el slug ("foro"): es lo que el sitio usa para identificar cada casa
    name: str
    maps_name: str
    address: AddressOut
    maps_url: str
    geo: GeoOut
    hours: OpeningHoursOut
    instagram: str | None
    facebook: str | None

    @classmethod
    def from_model(cls, branch: Branch) -> BranchOut:
        """La tabla es plana; el sitio espera address, geo y hours como objetos anidados."""
        return cls(
            id=branch.slug,
            name=branch.name,
            maps_name=branch.maps_name,
            address=AddressOut.model_validate(branch),  # from_attributes: toma street, city...
            maps_url=branch.maps_url,
            geo=GeoOut.model_validate(branch),
            hours=OpeningHoursOut.model_validate(branch),
            instagram=branch.instagram,
            facebook=branch.facebook,
        )


class GalleryPhotoOut(ApiModel):
    name: str
    title: str
    alt: str


class GalleryOut(ApiModel):
    branch_id: str
    photos: list[GalleryPhotoOut]

    @classmethod
    def from_models(cls, branch: Branch, photos: list[GalleryPhoto]) -> GalleryOut:
        return cls(
            branch_id=branch.slug,
            photos=[GalleryPhotoOut(name=p.image_name, title=p.title, alt=p.alt) for p in photos],
        )
