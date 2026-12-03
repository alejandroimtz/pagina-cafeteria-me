// Formateadores reutilizables. Se crean UNA vez (fuera de las funciones)
// porque construir un Intl.DateTimeFormat es relativamente costoso.
const timeFormatter = new Intl.DateTimeFormat('es-MX', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

const priceFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 0, // los precios son enteros: "$75" en vez de "$75.00"
  maximumFractionDigits: 0,
})

/**
 * Formatea un precio en pesos mexicanos.
 * formatPrice(75) -> "$75"
 */
export function formatPrice(pesos: number): string {
  return priceFormatter.format(pesos)
}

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
