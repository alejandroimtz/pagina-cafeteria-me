import { useState } from 'react'
import { foroTimeZone, showings } from '../data/cartelera'
import { splitFeatured, todayIn, upcomingShowings } from '../lib/cartelera'

/**
 * Cartelera lista para mostrar: la función destacada aparte y el resto en orden.
 * Se calcula UNA vez en la página y se reparte a Destacado y Cartelera por props,
 * así los dos usan exactamente el mismo "hoy".
 * En el sprint 5, aquí se pedirán los datos a la API en lugar de importarlos.
 */
export function useCartelera() {
  // Leer el reloj es "impuro": se hace una vez, al montar (inicializador de useState)
  const [today] = useState(() => todayIn(new Date(), foroTimeZone))
  const { featured, rest } = splitFeatured(upcomingShowings(showings, today))
  return { today, featured, rest }
}
