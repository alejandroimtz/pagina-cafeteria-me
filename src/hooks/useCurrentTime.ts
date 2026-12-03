import { useEffect, useState } from 'react'

/**
 * Hook personalizado: devuelve la fecha y hora actual y se actualiza cada `intervalMs`.
 * Los hooks personalizados empiezan con "use" y permiten reutilizar lógica con estado
 * entre componentes (algo así como un mixin o un ChangeNotifier reutilizable en Flutter).
 */
export function useCurrentTime(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id) // limpieza: como cancelar un Timer en dispose()
  }, [intervalMs])

  return now
}
