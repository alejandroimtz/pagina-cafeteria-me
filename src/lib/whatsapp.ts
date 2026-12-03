import { business } from '../data/business'

/** Mensaje general para los botones "Pedir por WhatsApp". */
export const ORDER_MESSAGE = '¡Hola! Me gustaría hacer un pedido.'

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
