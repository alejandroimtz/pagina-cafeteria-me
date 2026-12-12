import { useState } from 'react'
import { useBranch, useContent } from '../context/content'
import { splitFeatured, todayIn, upcomingShowings } from '../lib/cartelera'

/**
 * Cartelera lista para mostrar: la función destacada aparte y el resto en orden.
 * Se calcula UNA vez en la página y se reparte a Destacado y Cartelera por props,
 * así los dos usan exactamente el mismo "hoy".
 */
export function useCartelera() {
  const { cartelera } = useContent()
  const { timeZone } = useBranch('foro').hours
  // Leer el reloj es "impuro": se hace una vez, al montar (inicializador de useState)
  const [today] = useState(() => todayIn(new Date(), timeZone))
  const upcoming = cartelera.status === 'ready' ? upcomingShowings(cartelera.showings, today) : []
  const { featured, rest } = splitFeatured(upcoming)
  // upcoming (todas, en orden) es para los datos de Google; featured y rest, para la pantalla
  return { status: cartelera.status, today, upcoming, featured, rest }
}
