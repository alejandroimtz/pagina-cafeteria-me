// Exporta los datos del sitio (src/data/*.ts) a un JSON que el backend carga en la base.
// Uso: npm run seed:export   →  escribe backend/app/seed_data.json
//
// ¿Por qué no copiarlos a mano a Python? Son más de 50 productos y 19 fotos: un precio mal
// copiado pasaría desapercibido. Así salen de la misma fuente que ya se ve en el sitio.

import { writeFile } from 'node:fs/promises'
import { runnerImport } from 'vite'

const OUTPUT = new URL('../backend/app/seed_data.json', import.meta.url)
const MS_PER_DAY = 24 * 60 * 60 * 1000

// Node no entiende estos .ts tal cual (import.meta.env, imports sin extensión); Vite sí.
// configFile: false → solo hace falta su capacidad de leer módulos, no los plugins del sitio.
async function load(path) {
  const { module } = await runnerImport(path, { configFile: false, logLevel: 'error' })
  return module
}

const { business } = await load('./src/data/business.ts')
const { menu } = await load('./src/data/menu.ts')
const { cafeGallery, foroGallery } = await load('./src/data/gallery.ts')
const { showings, foroTimeZone } = await load('./src/data/cartelera.ts')
const { todayIn } = await load('./src/lib/cartelera.ts')

// Los ejemplos tienen fechas relativas a HOY. Guardar la fecha exacta los dejaría vencidos en
// unos días, así que se guarda la distancia: "dentro de 2 días". Python la vuelve a sumar.
const today = Date.parse(todayIn(new Date(), foroTimeZone))
const sampleShowings = showings
  .filter((showing) => showing.isSample)
  .map(({ id: _id, isSample: _isSample, date, ...rest }) => ({
    ...rest,
    daysFromToday: (Date.parse(date) - today) / MS_PER_DAY,
  }))

const data = {
  branches: business.branches,
  menu,
  galleries: [cafeGallery, foroGallery],
  sampleShowings,
}

await writeFile(OUTPUT, `${JSON.stringify(data, null, 2)}\n`, 'utf8')

const items = menu.flatMap((category) => category.groups).flatMap((group) => group.items)
const photos = data.galleries.flatMap((gallery) => gallery.photos)
console.log(
  `seed_data.json: ${data.branches.length} casas, ${items.length} productos, ` +
    `${photos.length} fotos, ${sampleShowings.length} funciones de ejemplo`,
)
