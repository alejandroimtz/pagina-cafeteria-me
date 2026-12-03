// Convierte las fotos originales (JPEG pesados del celular) a WebP optimizado.
// Uso: npm run images
//
// Por cada foto genera 2 tamaños para que el navegador elija (srcset):
//   - 480 px de ancho  -> celulares
//   - 960 px de ancho  -> tablets, escritorio y pantallas de alta densidad
//
// Además: corrige la rotación y ELIMINA los metadatos EXIF
// (las fotos de celular pueden traer la ubicación GPS de quien las tomó).

import { mkdir, stat } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const INPUT_DIR = 'fotos-originales'
const OUTPUT_DIR = 'src/assets/images'
const WIDTHS = [480, 960]
const ASPECT = 4 / 3 // alto / ancho: todas las fotos son verticales 3:4
const QUALITY = 78 // buen equilibrio calidad/peso para fotos

// Foto original -> nombre descriptivo (mejor para SEO que "me-21").
// cropBottom: fracción a recortar abajo (0.18 = 18 %).
const photos = [
  { file: 'me-21.jpeg', name: 'entrada', cropBottom: 0.18 }, // hay personas en el borde inferior
  { file: 'me-18.jpeg', name: 'barra' },
  { file: 'me-1.jpeg', name: 'mascara-veneciana' },
  { file: 'me-19.jpeg', name: 'pintura-rostros' },
  { file: 'me-8.jpeg', name: 'terraza' },
  { file: 'me-2.jpeg', name: 'bebida-arte-latte' },
  { file: 'me-22.jpeg', name: 'rincon-lampara' },
  { file: 'me-5.jpeg', name: 'pintura-mujer' },
  { file: 'me-9.jpeg', name: 'salon' },
  { file: 'me-14.jpeg', name: 'cappuccino' },
  { file: 'me-10.jpeg', name: 'abanico' },
  { file: 'me-7.jpeg', name: 'arbol-patio' },
  { file: 'me-3.jpeg', name: 'ensalada' },
]

await mkdir(OUTPUT_DIR, { recursive: true })

let totalBefore = 0
let totalAfter = 0

for (const photo of photos) {
  const inputPath = path.join(INPUT_DIR, photo.file)

  // .rotate() sin argumentos = aplicar la orientación guardada en el EXIF
  let image = sharp(inputPath).rotate()
  const { width, height } = await image.metadata()
  totalBefore += (await stat(inputPath)).size

  if (photo.cropBottom) {
    const keptHeight = Math.round(height * (1 - photo.cropBottom))
    image = image.extract({ left: 0, top: 0, width, height: keptHeight })
  }

  for (const targetWidth of WIDTHS) {
    const outputPath = path.join(OUTPUT_DIR, `${photo.name}-${targetWidth}.webp`)
    const info = await image
      .clone() // clone(): reutiliza la imagen leída para cada tamaño
      .resize(targetWidth, Math.round(targetWidth * ASPECT), { fit: 'cover' })
      .webp({ quality: QUALITY })
      .toFile(outputPath) // sharp NO copia metadatos salvo que se pida con .withMetadata()
    totalAfter += info.size
    console.log(`✓ ${outputPath}  ${(info.size / 1024).toFixed(0)} KB`)
  }
}

const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`
console.log(`\nOriginales: ${kb(totalBefore)}  →  WebP (2 tamaños): ${kb(totalAfter)}`)
