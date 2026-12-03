import { useCallback, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { DARK_QUERY, THEME_STORAGE_KEY, type Theme } from '../config/theme'

const root = document.documentElement

/** El tema que dejó puesto el script del <head> (THEME_INIT_SCRIPT). */
const themeOnPage = (): Theme => (root.dataset.theme === 'dark' ? 'dark' : 'light')

const systemTheme = (): Theme => (matchMedia(DARK_QUERY).matches ? 'dark' : 'light')

/** ¿La persona eligió un tema con el botón? (si no, seguimos al sistema) */
function hasStoredChoice(): boolean {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) !== null
  } catch {
    return false // localStorage bloqueado: nos comportamos como si no hubiera elección
  }
}

function storeChoice(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Sin almacenamiento el cambio funciona igual; solo no se recordará en la próxima visita
  }
}

/**
 * Tema claro/oscuro de la página.
 * - Al entrar: lo que eligió antes la persona o, si nunca eligió, lo que pide su sistema.
 * - Si no ha elegido y cambia el tema del sistema (p. ej. modo oscuro automático al anochecer),
 *   la página lo sigue en vivo.
 * - toggle(): cambia el tema, lo recuerda y lo anima con un fundido suave si el navegador lo soporta.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(themeOnPage)

  const apply = useCallback((next: Theme, animate: boolean) => {
    const update = () => {
      // flushSync: React actualiza el botón YA (no en el siguiente ciclo), para que
      // la "foto" final del fundido incluya el ícono nuevo
      flushSync(() => setTheme(next))
      root.dataset.theme = next
    }

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
    // View Transitions: el navegador toma una "foto" de la página, aplica el cambio
    // y hace un fundido entre ambas. Si no existe la función (navegadores viejos), cambio directo.
    if (animate && !reducedMotion && document.startViewTransition) {
      document.startViewTransition(update)
    } else {
      update()
    }
  }, [])

  // Seguir al sistema mientras la persona no haya elegido
  useEffect(() => {
    const media = matchMedia(DARK_QUERY)
    const handleChange = () => {
      if (!hasStoredChoice()) apply(systemTheme(), false)
    }
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [apply])

  const toggle = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    storeChoice(next)
    apply(next, true)
  }, [theme, apply])

  return { theme, toggle }
}
