import { createContext } from 'react'

/** Avisa a la página que el servidor ya no reconoce la sesión (venció o desactivaron la cuenta). */
export const SessionLostContext = createContext<() => void>(() => {})
