import type { GalleryData } from '../data/gallery'
import type { Branch } from '../types/business'
import type { Showing } from '../types/cartelera'
import type { MenuCategory } from '../types/menu'
import { hasImage } from './images'

// Ruta relativa: el sitio y la API comparten dominio. En desarrollo, Vite reenvía /api al
// backend (vite.config.ts). Así no hace falta abrir la CSP ni depender de CORS.
const API = '/api'

// La API avisa en 5 s si su base está apagada (503); damos un poco más antes de rendirnos
const TIMEOUT_MS = 8000

/**
 * Pide un JSON y comprueba que se pueda usar.
 * `as T` es una PROMESA nuestra: TypeScript no revisa lo que llega por la red. Por eso cada
 * recurso trae su `isUsable`: si no pasa, se trata como un error y la página usa su respaldo.
 */
async function getJson<T>(path: string, signal: AbortSignal, isUsable: (data: T) => boolean): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    // Se cancela si la página se desmonta O si se acaba el tiempo, lo que ocurra primero
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
    headers: { Accept: 'application/json' },
  })
  // fetch NO falla con un 404 o un 503: hay que revisarlo a mano
  if (!response.ok) throw new Error(`${path}: la API respondió ${response.status}`)

  const data = (await response.json()) as T
  if (!isUsable(data)) throw new Error(`${path}: la respuesta no tiene la forma esperada`)
  return data
}

/** Las casas. `required` son las que el sitio necesita sí o sí para dibujarse. */
export function fetchBranches(signal: AbortSignal, required: string[]): Promise<Branch[]> {
  return getJson<Branch[]>(
    '/branches',
    signal,
    (data) => Array.isArray(data) && required.every((id) => data.some((branch) => branch.id === id)),
  )
}

/** El menú. Uno vacío no es un menú: en ese caso conviene el respaldo. */
export function fetchMenu(signal: AbortSignal): Promise<MenuCategory[]> {
  return getJson<MenuCategory[]>('/menu', signal, (data) => Array.isArray(data) && data.length > 0)
}

export async function fetchGallery(signal: AbortSignal, branchId: string): Promise<GalleryData> {
  const gallery = await getJson<GalleryData>(`/branches/${branchId}/gallery`, signal, (data) =>
    Array.isArray(data?.photos),
  )
  // Una foto que este sitio no tiene compilada haría fallar toda la página: se omite
  return { ...gallery, photos: gallery.photos.filter((photo) => hasImage(photo.name)) }
}

/** La cartelera. Aquí una lista vacía SÍ es válida: significa que no hay funciones anunciadas. */
export async function fetchShowings(signal: AbortSignal, branchId: string): Promise<Showing[]> {
  const showings = await getJson<Showing[]>(`/branches/${branchId}/showings`, signal, Array.isArray)
  return showings.map((showing) =>
    showing.image && !hasImage(showing.image.name) ? { ...showing, image: undefined } : showing,
  )
}
