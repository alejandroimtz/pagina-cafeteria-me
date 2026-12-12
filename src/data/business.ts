import type { Branch, Business } from '../types/business'

// Datos de la marca (teléfono, lema...) y RESPALDO de las casas: la página arranca con estos y
// los reemplaza con los de la API (context/ContentProvider.tsx). Si la API falla, se quedan estos.

const TIME_ZONE = 'America/Mexico_City' // Puebla usa la hora del centro (sin horario de verano desde 2022)

export const business = {
  name: 'Mientras Espero',
  tagline: 'Café galería',
  city: 'Tehuacán',
  phoneDisplay: '238 228 9003', // mismo WhatsApp para las dos sucursales
  // En desarrollo se puede sobrescribir con VITE_WHATSAPP_NUMBER (.env.development.local).
  // Si la variable no existe, se usa el número real de la cafetería.
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '522382289003',
  social: {
    uberEats: null, // PENDIENTE: enlace de la tienda en Uber Eats
  },
  // Coordenadas y nombres tomados de los enlaces de Google Maps de cada sucursal.
  // (Existe una tercera, "Cafe&Galeria", que está cerrada: no se incluye.)
  branches: [
    {
      id: 'reforma',
      name: 'Reforma',
      mapsName: 'Mientras Espero Reforma',
      address: {
        street: 'Av. Reforma Nte. 217',
        neighborhood: 'Centro de la Ciudad',
        postalCode: '75700',
        city: 'Tehuacán',
        state: 'Puebla',
        country: 'MX',
      },
      mapsUrl: 'https://maps.app.goo.gl/UN1wMXp1xoimpiBYA',
      geo: { latitude: 18.4657128, longitude: -97.394227 },
      hours: {
        timeZone: TIME_ZONE,
        schedule: [{ days: [0, 1, 2, 3, 4, 5, 6], label: 'Lunes a domingo', opens: '08:30', closes: '22:30' }],
      },
      instagram: 'https://www.instagram.com/mientrasesperocafe/',
      facebook: 'https://www.facebook.com/mientrasesperocafegaleria/',
    },
    {
      id: 'foro',
      name: 'Foro&Café',
      mapsName: 'Mientras Espero Foro&Café',
      address: {
        street: 'Dr. Ricardo Cacho Jiménez 109',
        neighborhood: 'Centro de la Ciudad',
        postalCode: '75700',
        city: 'Tehuacán',
        state: 'Puebla',
        country: 'MX',
      },
      mapsUrl: 'https://maps.app.goo.gl/wyL42sXS8LWdWFte8',
      geo: { latitude: 18.4636026, longitude: -97.3934738 },
      hours: {
        timeZone: TIME_ZONE,
        schedule: [
          { days: [1, 2, 3, 4, 5, 6], label: 'Lunes a sábado', opens: '12:00', closes: '22:30' },
          { days: [0], label: 'Domingo', opens: '14:00', closes: '22:30' },
        ],
      },
      instagram: 'https://www.instagram.com/mientrasesperoforo/',
      facebook: 'https://www.facebook.com/p/Mientras-Espero-Foro-Caf%C3%A9-100077689428434/',
    },
  ],
} satisfies Business

/** Busca una sucursal por id. Falla con un mensaje claro si el id no existe. */
export function getBranch(id: string): Branch {
  const branch = business.branches.find((item) => item.id === id)
  if (!branch) throw new Error(`Sucursal no encontrada: "${id}"`)
  return branch
}
