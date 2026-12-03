import type { Branch } from '../types/business'

/** "Av. Reforma Nte. 217, Centro de la Ciudad, 75700 Tehuacán, Puebla, México" */
export function fullAddress(branch: Branch): string {
  const { address } = branch
  return `${address.street}, ${address.neighborhood}, ${address.postalCode} ${address.city}, ${address.state}, México`
}

/**
 * Abre Google Maps en modo "cómo llegar" con la sucursal como destino.
 * En el celular abre la app de Maps y calcula la ruta desde donde está la persona.
 * Formato oficial "Maps URLs": no necesita API key.
 * Usamos el nombre EXACTO del lugar: con solo "Mientras Espero" hay varios resultados.
 */
export function directionsUrl(branch: Branch): string {
  const query = encodeURIComponent(`${branch.mapsName}, ${fullAddress(branch)}`)
  return `https://www.google.com/maps/dir/?api=1&destination=${query}`
}

/**
 * Mapa para insertar en un iframe (este formato no necesita API key).
 * Usamos las coordenadas: con el nombre, Google muestra varias sucursales sin marcar ninguna.
 * z=17 = nivel de zoom de calle.
 */
export function embedUrl(branch: Branch): string {
  const { latitude, longitude } = branch.geo
  return `https://www.google.com/maps?q=${latitude},${longitude}&z=17&output=embed`
}
