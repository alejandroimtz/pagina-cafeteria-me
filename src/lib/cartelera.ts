import type { Price, Showing } from '../types/cartelera'
import { formatPrice, formatTime } from './format'

// 'en-CA' escribe las fechas como "2026-12-05": el mismo formato que usamos en los datos.
// (Se usa solo como formato interno, nunca se muestra.)
const isoDateFormatter = (timeZone: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })

/** Fecha de HOY ("AAAA-MM-DD") en la zona horaria indicada, no en la de la computadora. */
export function todayIn(now: Date, timeZone: string): string {
  return isoDateFormatter(timeZone).format(now)
}

/** "2026-12-05" + 3 días -> "2026-12-08". Hace bien los cambios de mes y de año. */
export function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  // Date.UTC: trabajamos en UTC para que el horario de verano de ningún país mueva el día
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10)
}

/**
 * Funciones de hoy en adelante, ordenadas por fecha y hora.
 * Las que no tienen hora van al final de su día.
 * Función PURA: no modifica la lista original (sort() la modificaría, por eso copiamos con filter).
 */
export function upcomingShowings(showings: Showing[], today: string): Showing[] {
  return showings
    .filter((showing) => showing.date >= today) // "AAAA-MM-DD" se puede comparar como texto
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '99:99').localeCompare(b.time ?? '99:99'))
}

/**
 * Separa la PRÓXIMA función destacada del resto (recibe la lista ya ordenada).
 * Si hay varias destacadas, gana la más cercana y las demás se quedan en la lista.
 */
export function splitFeatured(upcoming: Showing[]): { featured: Showing | null; rest: Showing[] } {
  const featured = upcoming.find((showing) => showing.featured) ?? null
  return { featured, rest: upcoming.filter((showing) => showing !== featured) }
}

// Para MOSTRAR la fecha: se fija timeZone 'UTC' porque la fecha ya viene "de Tehuacán";
// así nadie, en ningún país, la ve corrida un día.
const dayParts = new Intl.DateTimeFormat('es-MX', {
  timeZone: 'UTC',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})
const longDate = new Intl.DateTimeFormat('es-MX', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

const toUtcDate = (isoDate: string) => new Date(`${isoDate}T12:00:00Z`)
const clean = (text: string) => text.replace('.', '') // "dic." -> "dic"

/** "2026-12-05" -> { day: "5", month: "dic", weekday: "sáb", long: "sábado, 5 de diciembre" } */
export function showingDate(isoDate: string) {
  const date = toUtcDate(isoDate)
  const get = (type: 'day' | 'month' | 'weekday') =>
    clean(dayParts.formatToParts(date).find((part) => part.type === type)?.value ?? '')
  return { day: get('day'), month: get('month'), weekday: get('weekday'), long: longDate.format(date) }
}

/** "Hoy", "Mañana" o null: para destacar lo más próximo. */
export function relativeDay(isoDate: string, today: string): 'Hoy' | 'Mañana' | null {
  if (isoDate === today) return 'Hoy'
  if (isoDate === addDays(today, 1)) return 'Mañana'
  return null
}

/** null -> "Horario por confirmar"; "19:00" -> "7:00 p.m." */
export function describeTime(time: string | null): string {
  return time ? formatTime(time) : 'Horario por confirmar'
}

/** El switch sobre `kind` cubre los 3 casos; si mañana se agrega un cuarto, TypeScript avisa aquí. */
export function describePrice(price: Price): string {
  switch (price.kind) {
    case 'free':
      return 'Entrada libre'
    case 'paid':
      return formatPrice(price.amount) // aquí TypeScript ya sabe que `amount` existe
    case 'tbd':
      return 'Precio por confirmar'
  }
}

/** "Película" o la categoría del evento ("Música en vivo"). */
export function kindLabel(showing: Showing): string {
  return showing.kind === 'film' ? 'Película' : showing.category
}

/** Ficha técnica de una película: "Jean-Pierre Jeunet · Francia · 2001 · 122 min" (solo lo que exista). */
export function filmCredits(showing: Showing): string | null {
  if (showing.kind !== 'film') return null
  const parts = [
    showing.director,
    showing.country,
    showing.year?.toString(),
    showing.runtimeMinutes ? `${showing.runtimeMinutes} min` : undefined,
  ].filter(Boolean) // quita los undefined
  return parts.length > 0 ? parts.join(' · ') : null
}
