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

export interface OpeningHours {
  label: string // texto para mostrar: "Lunes a domingo"
  opens: string // formato 24 h "HH:MM", útil para SEO y cálculos
  closes: string
}

export interface Business {
  name: string
  tagline: string
  address: Address
  mapsUrl: string
  hours: OpeningHours
  phoneDisplay: string // cómo lo leen las personas
  whatsappNumber: string // solo dígitos con lada de país, para wa.me
  social: {
    facebook: string
    instagram: string
    uberEats: string | null // null = todavía no tenemos el enlace
  }
}
