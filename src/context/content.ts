import { createContext, useContext } from 'react'
import type { GalleryData } from '../data/gallery'
import type { Branch } from '../types/business'
import type { Showing } from '../types/cartelera'
import type { MenuCategory } from '../types/menu'

/**
 * La cartelera tiene tres estados posibles (unión discriminada, como Price).
 * No usa respaldo: los datos que trae el sitio son funciones de EJEMPLO, y enseñarlas
 * cuando falla la API haría que alguien viniera a ver algo que no existe.
 */
export type CarteleraState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; showings: Showing[] }

export interface Content {
  branches: Branch[]
  menu: MenuCategory[]
  gallery: GalleryData // la de la casa de esta página
  cartelera: CarteleraState
}

// Context = el Provider de Flutter: el dato vive arriba y cualquier componente lo lee
// sin que los intermedios tengan que pasarlo por props.
export const ContentContext = createContext<Content | null>(null)

/** Contenido del sitio (de la API o de respaldo). Como context.watch<Content>() en Flutter. */
export function useContent(): Content {
  const content = useContext(ContentContext)
  if (!content) throw new Error('useContent se usó fuera de <ContentProvider>')
  return content
}

/** Una casa por su id, con los datos más recientes. */
export function useBranch(id: string): Branch {
  const branch = useContent().branches.find((item) => item.id === id)
  if (!branch) throw new Error(`Sucursal no encontrada: "${id}"`)
  return branch
}
