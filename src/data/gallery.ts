export interface GalleryPhoto {
  name: string // nombre del archivo generado (sin tamaño ni extensión)
  title: string // ficha visible bajo la foto
  alt: string // descripción para lectores de pantalla y Google
}

/** Una galería = las fotos de UNA sucursal (su id sale de data/business.ts). */
export interface GalleryData {
  branchId: string
  photos: GalleryPhoto[]
}

// Café galería (Reforma). La foto "entrada" se usa en el Inicio, por eso no se repite aquí.
export const cafeGallery: GalleryData = {
  branchId: 'reforma',
  photos: [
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
      name: 'marco-dorado',
      title: 'Marco dorado',
      alt: 'Relieve ovalado de una figura clásica dentro de un gran marco dorado, sobre una pared roja',
    },
    {
      name: 'pintura-mujer',
      title: 'Retrato',
      alt: 'Pintura colorida de una mujer envuelta en telas con figuras geométricas',
    },
    {
      name: 'terraza-otro-angulo',
      title: 'La terraza, otro ángulo',
      alt: 'La terraza vista desde otro ángulo: mesas de madera, helechos colgantes y el patio iluminado al fondo',
    },
    {
      name: 'cappuccino',
      title: 'Cappuccino',
      alt: 'Cappuccino con espuma en taza blanca sobre una mesa de madera',
    },
    {
      name: 'escritorio-ladrillo',
      title: 'El escritorio',
      alt: 'Escritorio de madera con lámpara encendida y sillón, frente a un muro de ladrillo con un cuadro pequeño',
    },
    {
      name: 'abanico',
      title: 'El abanico',
      alt: 'Gran abanico oriental turquesa con flores de cerezo pintadas, colgado en la pared',
    },
    {
      name: 'arbol-patio',
      title: 'El árbol',
      alt: 'Árbol iluminado de noche en el patio, con una mesa de madera alrededor del tronco',
    },
    {
      name: 'ensalada',
      title: 'Ensalada Mientras Espero',
      alt: 'Ensalada con hojas verdes, arándanos, champiñones y pollo en un tazón blanco',
    },
  ],
}

// Foro&Café. La primera foto es la "destacada" (ocupa dos columnas en celular).
export const foroGallery: GalleryData = {
  branchId: 'foro',
  photos: [
    {
      name: 'foro-carteles-sillon',
      title: 'Cartelera',
      alt: 'Pared roja con carteles de cine iluminados, entre ellos Amélie, y un sillón de terciopelo con cojines rojos',
    },
    {
      name: 'foro-patio-barra',
      title: 'El patio',
      alt: 'Patio largo de noche con barra de madera, bancos altos, velas y macetas a lo largo de la pared',
    },
    {
      name: 'foro-carteles',
      title: 'Afiches',
      alt: 'Carteles de las películas Amélie y Padre Madre Hermana Hermano, de Jim Jarmusch, en una pared roja',
    },
    {
      name: 'foro-biblioteca',
      title: 'La biblioteca',
      alt: 'Sala con mesas de madera y dos libreros llenos de libros, junto a una pintura colorida',
    },
    {
      name: 'foro-patio-noche',
      title: 'Bajo las luces',
      alt: 'Pasillo exterior de noche con plantas, lámparas de pared y mesas altas',
    },
  ],
}
