import { useEffect, useState } from 'react'
import type { IconName } from '../components/ui/Icon'
import type { Role } from '../types/panel'

export interface PanelView {
  id: string
  label: string
  icon: IconName
}

const HOME: PanelView = { id: 'inicio', label: 'Inicio', icon: 'home' }
const ACCOUNTS: PanelView = { id: 'cuentas', label: 'Cuentas', icon: 'users' }
const PASSWORD: PanelView = { id: 'contrasena', label: 'Mi contraseña', icon: 'key' }

/** Ocultarle "Cuentas" al empleado es comodidad, no seguridad: quien lo impide es la API. */
const VIEWS: Record<Role, readonly PanelView[]> = {
  owner: [HOME, ACCOUNTS, PASSWORD],
  employee: [HOME, PASSWORD],
}

/**
 * Qué sección del panel se ve, según el # de la dirección (/panel/#cuentas).
 * Guardarlo en la dirección hace que funcionen solos el botón "atrás", recargar y los marcadores.
 */
export function usePanelView(role: Role): { views: readonly PanelView[]; current: PanelView } {
  const views = VIEWS[role]
  const [id, setId] = useState(() => location.hash.slice(1))

  useEffect(() => {
    const handleChange = () => {
      const next = location.hash.slice(1)
      // "Saltar al contenido" también cambia el # (#contenido), y eso no es cambiar de sección
      if (next === '' || views.some((view) => view.id === next)) {
        setId(next)
        scrollTo({ top: 0, behavior: 'instant' })
      }
    }
    addEventListener('hashchange', handleChange)
    return () => removeEventListener('hashchange', handleChange)
  }, [views])

  // Un # desconocido, o de una sección que no le toca a este rol, muestra el inicio
  return { views, current: views.find((view) => view.id === id) ?? HOME }
}
