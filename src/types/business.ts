// "Forma" que deben tener los datos del negocio.
// Es como una clase modelo de Dart, pero solo existe para el editor:
// al compilar, TypeScript la borra y no llega al navegador.

export interface Address {
  street: string
  neighborhood: string
  postalCode: string
  city: string
  state: string
  country: string
}

/** Día de la semana como lo numera JavaScript: 0 = domingo, 1 = lunes ... 6 = sábado */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** Un tramo del horario: "Lunes a sábado, 12:00 a 22:30" */
export interface DaySchedule {
  days: Weekday[]
  label: string // texto para mostrar: "Lunes a sábado"
  opens: string // formato 24 h "HH:MM", útil para SEO y cálculos
  closes: string
}

export interface OpeningHours {
  timeZone: string // zona horaria IANA del local, p. ej. "America/Mexico_City"
  schedule: DaySchedule[]
}

// Lo que es PROPIO de cada local
export interface Branch {
  id: string // 'reforma', 'foro': para buscarla y como key de React
  name: string // nombre corto para mostrar: "Reforma"
  mapsName: string // nombre EXACTO en Google Maps: "Mientras Espero Reforma"
  address: Address
  mapsUrl: string
  geo: { latitude: number; longitude: number }
  hours: OpeningHours
  instagram: string | null // null = esa casa no tiene cuenta
  facebook: string | null
}

// Lo que COMPARTE toda la marca
export interface Business {
  name: string
  tagline: string
  city: string
  phoneDisplay: string // cómo lo leen las personas
  whatsappNumber: string // solo dígitos con lada de país, para wa.me
  social: {
    uberEats: string | null // null = todavía no tenemos el enlace
  }
  branches: Branch[]
}
