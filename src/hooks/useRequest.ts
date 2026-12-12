import { useCallback, useContext, useRef, useState } from 'react'
import { SessionLostContext } from '../context/session'
import { ApiError } from '../lib/panelApi'

/**
 * Ejecuta una petición llevando la cuenta de "¿está en curso?" y "¿falló?".
 * Es el mismo patrón que un Cubit con estados loading / error en Flutter.
 */
export function useRequest() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const sessionLost = useContext(SessionLostContext)
  // El estado cambia hasta el siguiente dibujo; la ref, al instante: así un doble clic no envía dos veces
  const running = useRef(false)

  const run = useCallback(
    async (task: () => Promise<void>) => {
      if (running.current) return
      running.current = true
      setPending(true)
      setError(null)
      try {
        await task()
      } catch (cause) {
        if (cause instanceof ApiError && cause.status === 401) sessionLost()
        setError(cause instanceof ApiError ? cause.message : 'Ocurrió un error inesperado.')
      } finally {
        running.current = false
        setPending(false)
      }
    },
    [sessionLost],
  )

  return { pending, error, setError, run }
}
