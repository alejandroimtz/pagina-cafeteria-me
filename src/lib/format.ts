// Formateadores reutilizables. Se crean UNA vez (fuera de las funciones)
// porque construir un Intl.DateTimeFormat es relativamente costoso.
const timeFormatter = new Intl.DateTimeFormat('es-MX', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

/**
 * Convierte una hora "HH:MM" (24 h) a formato legible en español de México.
 * formatTime('08:30') -> "8:30 a.m."
 * formatTime('22:30') -> "10:30 p.m."
 */
export function formatTime(time24: string): string {
  const [hours, minutes] = time24.split(':').map(Number)
  // La fecha no importa; solo usamos la hora.
  const date = new Date(2000, 0, 1, hours, minutes)
  return timeFormatter.format(date)
}
