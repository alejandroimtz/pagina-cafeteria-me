// Datos estructurados (JSON-LD, vocabulario de schema.org).
// Le dicen a Google, con un formato que una máquina entiende sin adivinar,
// qué es cada cosa: la marca, sus sucursales (dirección, horario, teléfono, redes)
// y las funciones del Foro (eventos con fecha, lugar y precio).
// Con eso puede mostrar el negocio en Maps y los eventos en los resultados de búsqueda.
//
// Se arman A PARTIR DE los datos (business.ts, cartelera): si algo cambia, cambia aquí solo.
// No usa nada exclusivo de Vite, así que se puede probar con Node.

import { BRANCH_PAGE, PAGES } from '../config/site'
import type { Branch, Business, DaySchedule, Weekday } from '../types/business'
import type { Showing } from '../types/cartelera'

// schema.org nombra los días en inglés. Record<Weekday, ...> obliga a cubrir los 7.
const SCHEMA_DAYS: Record<Weekday, string> = {
  0: 'Sunday',
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
}

/** "238 228 9003" → "+52 238 228 9003" (formato internacional que pide schema.org). */
function internationalPhone(display: string): string {
  return `+52 ${display}`
}

/** Identificadores de los nodos: así un evento puede decir "mi lugar es ESTA sucursal". */
const ids = {
  organization: (siteUrl: string) => `${siteUrl}/#organizacion`,
  branch: (siteUrl: string, branch: Branch) => `${siteUrl}/#${branch.id}`,
}

/** URL e imagen de la página de una sucursal ("/foro/" para el Foro; "/" para Reforma). */
function branchPage(siteUrl: string, branch: Branch) {
  const page = PAGES[BRANCH_PAGE[branch.id] ?? 'cafe']
  return { url: `${siteUrl}${page.path}`, image: `${siteUrl}${page.ogImage}` }
}

function openingHours(schedule: DaySchedule[]) {
  return schedule.map((entry) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: entry.days.map((day) => SCHEMA_DAYS[day]),
    opens: entry.opens, // "08:30": schema.org ya usa HH:MM
    closes: entry.closes,
  }))
}

function organizationNode(business: Business, siteUrl: string) {
  return {
    '@type': 'Organization',
    '@id': ids.organization(siteUrl),
    name: business.name,
    url: `${siteUrl}/`,
    logo: `${siteUrl}/apple-touch-icon.png`,
    telephone: internationalPhone(business.phoneDisplay),
  }
}

function branchNode(branch: Branch, business: Business, siteUrl: string) {
  const page = branchPage(siteUrl, branch)
  return {
    '@type': 'CafeOrCoffeeShop',
    '@id': ids.branch(siteUrl, branch), // identificador único del nodo dentro del grafo
    name: branch.mapsName,
    url: page.url,
    image: page.image,
    telephone: internationalPhone(business.phoneDisplay),
    priceRange: '$',
    servesCuisine: ['Café', 'Panadería', 'Postres'],
    menu: `${page.url}#menu`, // las dos casas muestran el menú en su propia página
    address: {
      '@type': 'PostalAddress',
      streetAddress: branch.address.street,
      addressLocality: branch.address.city,
      addressRegion: branch.address.state,
      postalCode: branch.address.postalCode,
      addressCountry: 'MX', // código ISO del país
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: branch.geo.latitude,
      longitude: branch.geo.longitude,
    },
    hasMap: branch.mapsUrl,
    openingHoursSpecification: openingHours(branch.hours.schedule),
    sameAs: [branch.instagram, branch.facebook].filter((url) => url !== null),
    parentOrganization: { '@id': ids.organization(siteUrl) },
  }
}

/**
 * Diferencia con UTC de una fecha y hora LOCALES en una zona horaria: "-06:00" en Tehuacán.
 * Se calcula con Intl (no se escribe "-06:00" a mano) por si la regla de horario cambia algún día.
 */
export function utcOffset(date: string, time: string, timeZone: string): string {
  const [year, month, day] = date.split('-').map(Number)
  const [hours, minutes] = time.split(':').map(Number)
  const instant = new Date(Date.UTC(year, month - 1, day, hours, minutes))
  const name = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' })
    .formatToParts(instant)
    .find((part) => part.type === 'timeZoneName')?.value // "GMT-06:00" (o "GMT" si es cero)
  return name && name !== 'GMT' ? name.replace('GMT', '') : '+00:00'
}

interface ShowingContext {
  siteUrl: string
  venue: Branch // dónde ocurre: el Foro
  timeZone: string
  /** Convierte el nombre de una foto del sitio en URL completa (Vite le pone hash al nombre). */
  imageUrlFor?: (name: string) => string
}

/**
 * Una función de la cartelera como evento de schema.org.
 * Película → ScreeningEvent ("proyección") con la película en workPresented; lo demás → Event.
 * Solo se incluyen los datos que EXISTEN: un precio "por confirmar" no inventa un precio.
 */
export function showingNode(showing: Showing, ctx: ShowingContext) {
  const page = branchPage(ctx.siteUrl, ctx.venue)

  // Sin hora: solo la fecha ("2026-12-05"), que schema.org también acepta
  const startDate = showing.time
    ? `${showing.date}T${showing.time}:00${utcOffset(showing.date, showing.time, ctx.timeZone)}`
    : showing.date

  // Precio: las tres formas de Price, cada una con lo que le corresponde
  const priceInfo =
    showing.price.kind === 'free'
      ? {
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: 0, priceCurrency: 'MXN', url: `${page.url}#cartelera` },
        }
      : showing.price.kind === 'paid'
        ? { offers: { '@type': 'Offer', price: showing.price.amount, priceCurrency: 'MXN', url: `${page.url}#cartelera` } }
        : {} // 'tbd': mejor no decir nada que decir algo falso

  // Ficha de la película (solo en proyecciones, y solo los campos que haya)
  const movie =
    showing.kind === 'film'
      ? {
          workPresented: {
            '@type': 'Movie',
            name: showing.title,
            ...(showing.director && { director: { '@type': 'Person', name: showing.director } }),
            ...(showing.year && { dateCreated: String(showing.year) }),
            ...(showing.runtimeMinutes && { duration: `PT${showing.runtimeMinutes}M` }), // ISO 8601: "PT122M"
            ...(showing.country && { countryOfOrigin: { '@type': 'Country', name: showing.country } }),
          },
        }
      : {}

  return {
    '@type': showing.kind === 'film' ? 'ScreeningEvent' : 'Event',
    '@id': `${page.url}#funcion-${showing.id}`,
    name: showing.title,
    startDate,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', // presencial
    location: { '@id': ids.branch(ctx.siteUrl, ctx.venue) }, // → el nodo de la sucursal
    organizer: { '@id': ids.organization(ctx.siteUrl) },
    url: `${page.url}#cartelera`,
    image:
      showing.image && ctx.imageUrlFor ? ctx.imageUrlFor(showing.image.name) : page.image,
    ...(showing.description && { description: showing.description }),
    ...priceInfo,
    ...movie,
  }
}

/**
 * Página de la cafetería: la marca y TODAS las sucursales.
 * "@graph" permite varios objetos en un solo bloque, enlazados por "@id".
 */
export function buildStructuredData(business: Business, siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organizationNode(business, siteUrl),
      ...business.branches.map((branch) => branchNode(branch, business, siteUrl)),
    ],
  }
}

/**
 * Página del Foro: la marca, la sucursal del Foro y sus funciones.
 * ⚠️ Las funciones de EJEMPLO (isSample) NUNCA se publican: serían información falsa para Google.
 */
export function buildForoStructuredData(
  business: Business,
  ctx: ShowingContext & { showings: Showing[] },
) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organizationNode(business, ctx.siteUrl),
      branchNode(ctx.venue, business, ctx.siteUrl),
      ...ctx.showings.filter((showing) => !showing.isSample).map((showing) => showingNode(showing, ctx)),
    ],
  }
}

/**
 * Convierte a texto para meterlo en <script type="application/ld+json">.
 * Se escapa "<" para que un texto como "</script>" dentro de los datos
 * no pueda cerrar la etiqueta antes de tiempo (inyección de HTML).
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
