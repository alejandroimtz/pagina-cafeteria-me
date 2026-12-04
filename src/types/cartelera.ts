// Modelo de la cartelera del Foro. En el sprint 5 estos datos vendrán del panel de administración,
// así que esta forma es también el "contrato" que deberá devolver la API.

/**
 * Precio de entrada. Unión discriminada: el campo `kind` dice cuál de las tres formas es,
 * y solo la forma 'paid' tiene `amount`. Así es imposible guardar "entrada libre con precio de $80".
 */
export type Price =
  | { kind: 'free' } // Entrada libre
  | { kind: 'paid'; amount: number } // en pesos, entero
  | { kind: 'tbd' } // por confirmar (to be determined)

/** Campos que tienen TODAS las funciones, sean película o evento. */
interface ShowingBase {
  id: string
  title: string
  /** Día de la función, "AAAA-MM-DD" (hora de Tehuacán). */
  date: string
  /** Hora "HH:MM" en 24 h, o null si aún no se sabe. */
  time: string | null
  price: Price
  description?: string
  /** true = el dueño o un empleado la destacó (en el panel del sprint 5 será un interruptor). */
  featured?: boolean
  /** Foto para el panel de destacada. Hoy: una imagen del sitio; en el sprint 6, la que suban al panel. */
  image?: { name: string; alt: string }
  /** true = dato de prueba. Se muestra con la etiqueta EJEMPLO. */
  isSample?: boolean
}

export interface FilmShowing extends ShowingBase {
  kind: 'film'
  // Ficha técnica: todo opcional, se muestra solo lo que exista
  director?: string
  year?: number
  country?: string
  runtimeMinutes?: number
}

export interface EventShowing extends ShowingBase {
  kind: 'event'
  /** "Música en vivo", "Taller", "Literatura"... */
  category: string
}

/** Una función de la cartelera: película O evento. */
export type Showing = FilmShowing | EventShowing
