import { useCurrentTime } from '../../hooks/useCurrentTime'
import { formatTime } from '../../lib/format'
import { getOpenStatus, type OpenStatus as Status } from '../../lib/hours'
import type { OpeningHours } from '../../types/business'

/** Convierte el resultado del cálculo en una frase. */
function describe(status: Status): string {
  if (status.isOpen) return `Abierto ahora · cierra a las ${formatTime(status.closes)}`
  // Aquí TypeScript ya sabe que status.isOpen es false, así que `next` existe
  if (!status.next) return 'Cerrado'

  const time = formatTime(status.next.opens)
  if (status.next.dayOffset === 0) return `Cerrado · abre hoy a las ${time}`
  if (status.next.dayOffset === 1) return `Cerrado · abre mañana a las ${time}`
  return `Cerrado · abre el ${status.next.dayName} a las ${time}`
}

// Indicador "Abierto ahora" / "Cerrado", calculado con la hora del local.
// Recibe el horario como prop: así sirve para cualquier sucursal.
export function OpenStatus({ hours }: { hours: OpeningHours }) {
  const now = useCurrentTime()
  const status = getOpenStatus(now, hours)

  return (
    // role="status": si el texto cambia (p. ej. a las 10:30 p.m.), el lector de pantalla lo anuncia
    <p role="status" className="inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-sm font-medium ring-1 ring-cream-dark">
      <span
        aria-hidden="true"
        className={`size-2.5 rounded-full ${status.isOpen ? 'bg-emerald-700' : 'bg-burgundy-dark/40'}`}
      />
      {describe(status)}
    </p>
  )
}
