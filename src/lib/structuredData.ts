// Datos estructurados (JSON-LD, vocabulario de schema.org).
// Le dicen a Google, con un formato que una máquina entiende sin adivinar,
// que esto es una cafetería: dirección, coordenadas, horario, teléfono y redes.
// Con eso puede mostrar el negocio en Maps y en resultados enriquecidos.
//
// Se arman A PARTIR DE data/business.ts: si cambia un horario, cambia aquí solo.

import type { Branch, Business, DaySchedule, Weekday } from '../types/business'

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

function openingHours(schedule: DaySchedule[]) {
  return schedule.map((entry) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: entry.days.map((day) => SCHEMA_DAYS[day]),
    opens: entry.opens, // "08:30": schema.org ya usa HH:MM
    closes: entry.closes,
  }))
}

function branchNode(branch: Branch, business: Business, siteUrl: string) {
  return {
    '@type': 'CafeOrCoffeeShop',
    '@id': `${siteUrl}/#${branch.id}`, // identificador único del nodo dentro del grafo
    name: branch.mapsName,
    url: `${siteUrl}/`,
    image: `${siteUrl}/og-image.jpg`,
    telephone: internationalPhone(business.phoneDisplay),
    priceRange: '$',
    servesCuisine: ['Café', 'Panadería', 'Postres'],
    menu: `${siteUrl}/#menu`,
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
    sameAs: [branch.instagram, branch.facebook],
    parentOrganization: { '@id': `${siteUrl}/#organizacion` },
  }
}

/**
 * Grafo con la marca (Organization) y un nodo por sucursal.
 * "@graph" permite varios objetos en un solo bloque, enlazados por "@id".
 */
export function buildStructuredData(business: Business, siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organizacion`,
        name: business.name,
        url: `${siteUrl}/`,
        logo: `${siteUrl}/apple-touch-icon.png`,
        telephone: internationalPhone(business.phoneDisplay),
      },
      ...business.branches.map((branch) => branchNode(branch, business, siteUrl)),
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
