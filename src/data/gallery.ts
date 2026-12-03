export interface GalleryPhoto {
  name: string // nombre del archivo generado (sin tamaño ni extensión)
  title: string // ficha de museo visible
  alt: string // descripción para lectores de pantalla y Google
}

/** Todas las fotos son de esta sucursal */
export const galleryBranchId = 'reforma'

// La foto "entrada" se usa en el Inicio, por eso no se repite aquí.
export const galleryPhotos: GalleryPhoto[] = [
  {
    name: 'barra',
    title: 'La barra',
    alt: 'Barra de la cafetería con vitrina de postres, el logo ME pintado en la pared roja y lámpara de globos de luz',
  },
  {
    name: 'mascara-veneciana',
    title: 'Máscara veneciana',
    alt: 'Máscara veneciana de arlequín en un marco dorado, colgada sobre una pared roja',
  },
  {
    name: 'pintura-rostros',
    title: 'Rostros',
    alt: 'Pintura de estilo cubista con rostros en tonos azules y naranjas',
  },
  {
    name: 'terraza',
    title: 'La terraza',
    alt: 'Terraza de noche con mesas de madera, helechos colgantes y luz cálida',
  },
  {
    name: 'bebida-arte-latte',
    title: 'Arte en la taza',
    alt: 'Mano sosteniendo una taza con bebida caliente decorada con arte latte en forma de hoja',
  },
  {
    name: 'rincon-lampara',
    title: 'Rincón de la lámpara',
    alt: 'Rincón con lámpara vintage de flecos sobre una mesa redonda, bajo un cuadro de figuras con sombreros',
  },
  {
    name: 'pintura-mujer',
    title: 'Retrato',
    alt: 'Pintura colorida de una mujer envuelta en telas con figuras geométricas',
  },
  {
    name: 'salon',
    title: 'La terraza',
    alt: 'Salón interior con mesas de madera, helechos y vista hacia el patio iluminado',
  },
  {
    name: 'cappuccino',
    title: 'Cappuccino',
    alt: 'Cappuccino con espuma en taza blanca sobre una mesa de madera',
  },
  {
    name: 'abanico',
    title: 'El abanico',
    alt: 'Gran abanico oriental turquesa con flores de cerezo pintadas, colgado en la pared',
  },
  {
    name: 'arbol-patio',
    title: 'El Arbol',
    alt: 'Árbol iluminado de noche en el patio, con una mesa de madera alrededor del tronco',
  },
  {
    name: 'ensalada',
    title: 'Ensalada Mientras Espero',
    alt: 'Ensalada con hojas verdes, arándanos, champiñones y pollo en un tazón blanco',
  },
]
