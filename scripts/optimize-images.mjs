// Convierte las fotos originales (JPEG pesados del celular) a WebP optimizado.
// Uso: npm run images
//
// Por cada foto genera 3 tamaños para que el navegador elija (srcset):
//   - 480 px de ancho  -> celulares sencillos y la galería
//   - 720 px de ancho  -> la foto del Inicio en la mayoría de celulares
//   - 960 px de ancho  -> tablets, escritorio y pantallas de alta densidad
//
// Además: corrige la rotación y ELIMINA los metadatos EXIF
// (las fotos de celular pueden traer la ubicación GPS de quien las tomó).

import { mkdir, readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const INPUT_DIR = 'fotos-originales'
const OUTPUT_DIR = 'src/assets/images'
// Debe coincidir con IMAGE_WIDTHS de src/config/images.ts (si falta un tamaño,
// imageUrl() lanza un error claro al cargar la página)
const WIDTHS = [480, 720, 960]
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
  { file: 'me-9.jpeg', name: 'terraza-otro-angulo' },
  { file: 'me-14.jpeg', name: 'cappuccino' },
  { file: 'me-10.jpeg', name: 'abanico' },
  { file: 'me-7.jpeg', name: 'arbol-patio' },
  { file: 'me-3.jpeg', name: 'ensalada' },
  { file: 'me-23.jpeg', name: 'escritorio-ladrillo' },
  { file: 'me-24.jpeg', name: 'marco-dorado' },
  // Foro&Café (prefijo "foro-" para no chocar con nombres de la cafetería).
  // me-foro6.jpeg no se usa: es la misma biblioteca que me-foro5, pero horizontal.
  { file: 'me-foro2.jpeg', name: 'foro-carteles-sillon' },
  { file: 'me-foro1.jpeg', name: 'foro-patio-barra' },
  { file: 'me-foro3.jpeg', name: 'foro-carteles' },
  { file: 'me-foro5.jpeg', name: 'foro-biblioteca' },
  { file: 'me-foro4.jpeg', name: 'foro-patio-noche' },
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
console.log(`\nOriginales: ${kb(totalBefore)}  →  WebP (${WIDTHS.length} tamaños): ${kb(totalAfter)}`)

// ---------------------------------------------------------------------------
// Imágenes para compartir e íconos. Van a public/ porque se piden por URL fija
// (/og-image.jpg, /apple-touch-icon.png): WhatsApp o el iPhone no saben de hashes.
// ---------------------------------------------------------------------------
const PUBLIC_DIR = 'public'
const LOGO_SVG = 'src/assets/logo/logo-me.svg'
const BURGUNDY = '#70261d'

// Logo (SVG color crema) convertido a PNG del ancho pedido, con fondo transparente
const logoPng = (width) => sharp(LOGO_SVG, { density: 300 }).resize({ width }).png().toBuffer()

// 1) og-image.jpg, 1200 × 630: la proporción que usan WhatsApp, Facebook y X.
//    Izquierda: fondo borgoña con el logo. Derecha: la foto de la entrada.
const OG = { width: 1200, height: 630 }
// Misma foto y MISMO recorte que en el Inicio (quita a las personas del borde inferior)
const entranceSpec = photos.find((p) => p.name === 'entrada')
const entranceSource = sharp(path.join(INPUT_DIR, entranceSpec.file)).rotate()
const src = await entranceSource.metadata()
const croppedHeight = Math.round(src.height * (1 - entranceSpec.cropBottom))
// Ancho del panel = proporción de la foto ya recortada, para no volver a recortarla
const photoWidth = Math.round(OG.height * (src.width / croppedHeight))
const entrance = await entranceSource
  .extract({ left: 0, top: 0, width: src.width, height: croppedHeight })
  .resize(photoWidth, OG.height)
  .toBuffer()
const logoAreaWidth = OG.width - photoWidth
const ogLogo = await logoPng(Math.round(logoAreaWidth * 0.75))
const ogLogoHeight = (await sharp(ogLogo).metadata()).height

const ogInfo = await sharp({
  create: { width: OG.width, height: OG.height, channels: 3, background: BURGUNDY },
})
  .composite([
    {
      input: ogLogo,
      left: Math.round(logoAreaWidth * 0.125), // centrado: (1 − 0.75) / 2
      top: Math.round((OG.height - ogLogoHeight) / 2),
    },
    { input: entrance, left: logoAreaWidth, top: 0 },
  ])
  .jpeg({ quality: 82, mozjpeg: true }) // JPEG: el formato que aceptan TODAS las redes
  .toFile(path.join(PUBLIC_DIR, 'og-image.jpg'))
console.log(`✓ public/og-image.jpg  ${kb(ogInfo.size)}`)

// 1b) og-foro.jpg, 1200 × 630: tarjeta del Foro (estilo póster). Negro, logo blanco y franja borgoña.
//     Sin texto: sharp dibujaría las letras con las fuentes de ESTA computadora (Anton no está instalada).
const FORO_BLACK = '#0b0b0b'
const foroLogoSvg = (await readFile(LOGO_SVG, 'utf8')).replace(/fill="#FBF3E1"/i, 'fill="#F2F0EA"')
const foroLogo = await sharp(Buffer.from(foroLogoSvg), { density: 300 }).resize({ width: 620 }).png().toBuffer()
const foroLogoHeight = (await sharp(foroLogo).metadata()).height
const STRIPE = { width: 150, left: OG.width - 150 - 90 }
const ogForoInfo = await sharp({
  create: { width: OG.width, height: OG.height, channels: 3, background: FORO_BLACK },
})
  .composite([
    { input: foroLogo, left: 110, top: Math.round((OG.height - foroLogoHeight) / 2) },
    {
      // Franja vertical borgoña de borde a borde, como la barra de acento de la página
      input: { create: { width: STRIPE.width, height: OG.height, channels: 3, background: BURGUNDY } },
      left: STRIPE.left,
      top: 0,
    },
  ])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(path.join(PUBLIC_DIR, 'og-foro.jpg'))
console.log(`✓ public/og-foro.jpg  ${kb(ogForoInfo.size)}`)

// 2) apple-touch-icon.png, 180 × 180: el ícono si alguien "agrega a inicio" en iPhone.
//    Cuadrado sin esquinas redondeadas: iOS las redondea solo.
const ICON = 180
const iconLogo = await logoPng(Math.round(ICON * 0.8))
const iconLogoHeight = (await sharp(iconLogo).metadata()).height
const iconInfo = await sharp({
  create: { width: ICON, height: ICON, channels: 3, background: BURGUNDY },
})
  .composite([
    { input: iconLogo, left: Math.round(ICON * 0.1), top: Math.round((ICON - iconLogoHeight) / 2) },
  ])
  .png()
  .toFile(path.join(PUBLIC_DIR, 'apple-touch-icon.png'))
console.log(`✓ public/apple-touch-icon.png  ${kb(iconInfo.size)}`)
