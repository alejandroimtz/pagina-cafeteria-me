import { SITES, type PageId } from '../../config/site'
import { LogoMark } from '../ui/LogoMark'

// Colores de cada casa: fijos (tokens brand-*), porque el interruptor muestra LAS DOS marcas a la vez
const BRAND: Record<PageId, { thumb: string; ink: string; previewThumb: string; previewInk: string }> = {
  cafe: {
    thumb: 'bg-brand-cafe',
    ink: 'text-brand-cafe-ink',
    // Tailwind necesita ver cada clase COMPLETA escrita en el código (no se pueden armar con `preview:${...}`)
    previewThumb: 'preview:bg-brand-cafe',
    previewInk: 'preview:text-brand-cafe-ink',
  },
  foro: {
    thumb: 'bg-brand-foro',
    ink: 'text-brand-foro-ink',
    previewThumb: 'preview:bg-brand-foro',
    previewInk: 'preview:text-brand-foro-ink',
  },
}

interface SiteSwitchProps {
  current: PageId
  /** Se llama al dar clic en la casa actual (el encabezado lo usa para cerrar el menú móvil) */
  onCurrentClick?: () => void
}

/**
 * Interruptor entre las dos casas. Es también la MARCA del encabezado (cada lado lleva el logo).
 * Una ficha con el color de la casa actual marca dónde estás; al pasar el puntero (o el foco
 * del teclado) sobre la otra, la ficha se desliza hacia ella. La casa actual lleva al inicio
 * de la página (como el logo de cualquier sitio); la otra cambia de página.
 */
export function SiteSwitch({ current, onCurrentClick }: SiteSwitchProps) {
  const currentIndex = SITES.findIndex((site) => site.id === current)
  const other = SITES[1 - currentIndex] // con dos casas, la otra es 1 − índice

  // Posición de la ficha: bajo la casa actual; en vista previa, bajo la otra.
  const thumbPosition =
    currentIndex === 0 ? 'translate-x-0 preview:translate-x-full' : 'translate-x-full preview:translate-x-0'

  const itemClass =
    'relative z-10 flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-medium whitespace-nowrap outline-offset-2 transition-colors duration-300 sm:px-4'

  return (
    <nav aria-label="Casas de Mientras Espero">
      <div className="site-switch relative grid grid-cols-2 rounded-full bg-surface p-1 ring-1 ring-line">
        {/* La ficha que se desliza. Decorativa: el estado real lo dice aria-current. */}
        <span
          aria-hidden="true"
          className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full shadow-md ring-1 ring-line/50 transition-[translate,background-color] duration-300 ease-out ${thumbPosition} ${BRAND[current].thumb} ${BRAND[other.id].previewThumb}`}
        />

        {SITES.map((site) => {
          const isCurrent = site.id === current
          const content = (
            <>
              {/* Bajo 360 px no caben los logos: se ocultan y quedan solo los nombres cortos */}
              <LogoMark className="h-3.5 w-auto max-[359px]:hidden" />
              {/* Nombre corto en celular, completo desde 640 px (display: none no lo lee el lector) */}
              <span className="sm:hidden">{site.shortLabel}</span>
              <span className="max-sm:hidden">{site.label}</span>
              {isCurrent && <span className="sr-only"> (estás aquí)</span>}
            </>
          )

          return isCurrent ? (
            // Casa actual: lleva al inicio. En vista previa la ficha se va, y el texto vuelve a tinta normal.
            <a
              key={site.id}
              href="#inicio"
              aria-current="page"
              onClick={onCurrentClick}
              className={`${itemClass} ${BRAND[site.id].ink} preview:text-ink`}
            >
              {content}
            </a>
          ) : (
            <a key={site.id} href={site.href} data-other className={`${itemClass} text-ink ${BRAND[site.id].previewInk}`}>
              {content}
            </a>
          )
        })}
      </div>
    </nav>
  )
}
