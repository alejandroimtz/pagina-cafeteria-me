import { addDays, todayIn } from '../lib/cartelera'
import type { Showing } from '../types/cartelera'
import { getBranch } from './business'

export const foroTimeZone = getBranch('foro').hours.timeZone

// ⚠️ DATOS DE EJEMPLO (isSample: true). Se muestran con la etiqueta EJEMPLO y un aviso.
// Las fechas se calculan desde HOY para que la demostración nunca quede vacía.
// El sitio YA NO usa este archivo: lee la cartelera de la API. Solo lo lee `npm run seed:export`,
// para llenar la base de desarrollo. Por eso los ejemplos ya no viajan en el JavaScript publicado.
const today = todayIn(new Date(), foroTimeZone)

export const showings: Showing[] = [
  {
    id: 'ejemplo-amelie',
    kind: 'film',
    title: 'Amélie',
    date: addDays(today, 2),
    time: '19:00',
    price: { kind: 'free' },
    director: 'Jean-Pierre Jeunet',
    country: 'Francia',
    year: 2001,
    runtimeMinutes: 122,
    description: 'Una joven tímida de Montmartre decide cambiar, en secreto, la vida de quienes la rodean.',
    featured: true,
    image: {
      name: 'foro-carteles-sillon',
      alt: 'Cartel iluminado de Amélie en la pared roja del Foro, junto a un sillón de terciopelo',
    },
    isSample: true,
  },
  {
    id: 'ejemplo-jazz',
    kind: 'event',
    category: 'Música en vivo',
    title: 'Noche de jazz',
    date: addDays(today, 4),
    time: '20:00',
    price: { kind: 'tbd' },
    description: 'Un trío local toca estándares de jazz mientras disfrutas el menú de la casa.',
    isSample: true,
  },
  {
    id: 'ejemplo-jarmusch',
    kind: 'film',
    title: 'Padre Madre Hermana Hermano',
    date: addDays(today, 7),
    time: '18:30',
    price: { kind: 'paid', amount: 60 },
    // Sin país ni duración: así se ve una ficha incompleta
    director: 'Jim Jarmusch',
    year: 2025,
    isSample: true,
  },
  {
    id: 'ejemplo-lectura',
    kind: 'event',
    category: 'Literatura',
    title: 'Círculo de lectura',
    date: addDays(today, 9),
    time: null, // horario por confirmar
    price: { kind: 'free' },
    description: 'Charla abierta en la biblioteca del Foro. Trae tu libro favorito.',
    isSample: true,
  },
]
