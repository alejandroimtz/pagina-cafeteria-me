import { IMAGE_WIDTHS, type ImageWidth } from '../config/images'

// import.meta.glob es una función de Vite: importa TODOS los archivos que coinciden
// con el patrón, al compilar. Resultado (ejemplo):
// { '../assets/images/entrada-480.webp': '/assets/entrada-480-Bx7a.webp', ... }
// eager: true      -> se importan ya (no de forma diferida)
// import: 'default' -> nos quedamos solo con la URL final de cada archivo
const imageUrls = import.meta.glob<string>('../assets/images/*.webp', {
  eager: true,
  import: 'default',
})

/** ¿Existe esta imagen en el sitio? Para nombres que llegan de la API y no de nuestro código. */
export function hasImage(name: string): boolean {
  return IMAGE_WIDTHS.every((width) => `../assets/images/${name}-${width}.webp` in imageUrls)
}

/** URL final (con hash) de una imagen generada por `npm run images`. */
export function imageUrl(name: string, width: ImageWidth): string {
  const url = imageUrls[`../assets/images/${name}-${width}.webp`]
  if (!url) {
    // Falla en desarrollo con un mensaje claro si el nombre está mal escrito
    throw new Error(`Imagen no encontrada: "${name}-${width}.webp". ¿Ejecutaste npm run images?`)
  }
  return url
}

/**
 * Lista de candidatos para el atributo srcset:
 * "entrada-480.webp 480w, entrada-960.webp 960w"
 * El navegador elige el más adecuado según el ancho de pantalla y la densidad de píxeles.
 */
export function imageSrcSet(name: string): string {
  return IMAGE_WIDTHS.map((width) => `${imageUrl(name, width)} ${width}w`).join(', ')
}
