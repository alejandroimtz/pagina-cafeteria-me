import type { Business } from '../types/business'

// ÚNICA fuente de verdad de los datos del negocio.
// Si algo cambia (teléfono, horario...), se edita SOLO aquí.
export const business = {
  name: 'Mientras Espero',
  tagline: 'Café galería',
  address: {
    street: 'Av. Reforma Nte. 217',
    neighborhood: 'Centro de la Ciudad',
    postalCode: '75700',
    city: 'Tehuacán',
    state: 'Puebla',
    country: 'MX',
  },
  mapsUrl: 'https://maps.app.goo.gl/UN1wMXp1xoimpiBYA',
  hours: {
    label: 'Lunes a domingo',
    opens: '08:30',
    closes: '22:30',
  },
  phoneDisplay: '238 228 9003',
  // En desarrollo se puede sobrescribir con VITE_WHATSAPP_NUMBER (.env.development.local).
  // Si la variable no existe, se usa el número real de la cafetería.
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '522382289003',
  social: {
    facebook: 'https://www.facebook.com/mientrasesperocafegaleria/',
    instagram: 'https://www.instagram.com/mientrasesperocafe/',
    uberEats: null, // PENDIENTE: enlace de la tienda en Uber Eats
  },
} satisfies Business
