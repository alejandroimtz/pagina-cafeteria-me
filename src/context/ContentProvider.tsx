import { useEffect, useState, type ReactNode } from 'react'
import { business } from '../data/business'
import type { GalleryData } from '../data/gallery'
import { menu } from '../data/menu'
import { fetchBranches, fetchGallery, fetchMenu, fetchShowings } from '../lib/api'
import { ContentContext, type Content } from './content'

const BRANCH_IDS = business.branches.map((branch) => branch.id)

interface ContentProviderProps {
  /** Fotos con las que arranca la página; también dice de qué casa es. */
  fallbackGallery: GalleryData
  /** true: la página muestra la cartelera de su casa (solo el Foro). */
  withShowings?: boolean
  children: ReactNode
}

/**
 * Reparte el contenido del sitio a toda la página.
 *
 * 1. Dibuja DE INMEDIATO con los datos que ya trae el sitio: sin pantallas de carga.
 * 2. Pide los datos actuales a la API y, conforme llegan, los reemplaza.
 * 3. Si algo falla, esa parte se queda con sus datos de respaldo.
 */
export function ContentProvider({ fallbackGallery, withShowings = false, children }: ContentProviderProps) {
  const [content, setContent] = useState<Content>({
    branches: business.branches,
    menu,
    gallery: fallbackGallery,
    cartelera: { status: 'loading' },
  })
  const { branchId } = fallbackGallery

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    // Cada recurso va por su cuenta: si el menú falla, los horarios se actualizan igual
    function load<T>(request: Promise<T>, onSuccess: (data: T) => Partial<Content>, onError?: Partial<Content>) {
      request.then(
        (data) => {
          if (!signal.aborted) setContent((current) => ({ ...current, ...onSuccess(data) }))
        },
        (error: unknown) => {
          if (signal.aborted) return // la página se desmontó: no es un fallo
          console.warn('Contenido de respaldo:', error)
          if (onError) setContent((current) => ({ ...current, ...onError }))
        },
      )
    }

    load(fetchBranches(signal, BRANCH_IDS), (branches) => ({ branches }))
    load(fetchMenu(signal), (menu) => ({ menu }))
    load(fetchGallery(signal, branchId), (gallery) => ({ gallery }))
    if (withShowings) {
      load(
        fetchShowings(signal, branchId),
        (showings) => ({ cartelera: { status: 'ready', showings } }),
        { cartelera: { status: 'error' } },
      )
    }

    return () => controller.abort() // limpieza, como dispose(): cancela lo que siga pendiente
  }, [branchId, withShowings])

  return <ContentContext value={content}>{children}</ContentContext>
}
