import { business } from '../data/business'

/**
 * Mensaje de los botones "Pedir por WhatsApp". Las dos casas comparten número,
 * así que la página de una sucursal la nombra: orderMessage('Foro&Café').
 */
export function orderMessage(branchName?: string): string {
  return branchName ? `¡Hola! Me gustaría hacer un pedido en ${branchName}.` : '¡Hola! Me gustaría hacer un pedido.'
}

/** Mensaje general (sin sucursal). */
export const ORDER_MESSAGE = orderMessage()

/** Mensajes rápidos de la sección Contacto: un toque y el texto ya está escrito. */
export const QUICK_MESSAGES = [
  { label: 'Hacer un pedido', message: ORDER_MESSAGE },
  { label: 'Pedido a domicilio', message: '¡Hola! Quiero hacer un pedido a domicilio. Mi dirección es: ' },
  { label: 'Tengo una pregunta', message: '¡Hola! Tengo una pregunta: ' },
]

/**
 * Crea un enlace que abre WhatsApp con el chat de la cafetería.
 * Si se pasa un mensaje, aparece ya escrito en la caja de texto.
 *
 * buildWhatsAppUrl()                       -> https://wa.me/522382289003
 * buildWhatsAppUrl('Hola, quiero un latte') -> https://wa.me/522382289003?text=Hola%2C%20quiero%20un%20latte
 */
export function buildWhatsAppUrl(message?: string): string {
  const baseUrl = `https://wa.me/${business.whatsappNumber}`

  if (!message) return baseUrl

  return `${baseUrl}?text=${encodeURIComponent(message)}`
}
