import { brand } from '../data/brand'
import type { CartLine, OrderInfo } from '../types/cart'
import { buildOrderSummary } from './orderSummary'

const HANDOFF_KEY = 'vida-acai-whatsapp-handoff-v1'

/** Enlace de WhatsApp con el pedido completo ya escrito. */
export function buildWhatsAppUrl(
  lines: CartLine[],
  details: Partial<OrderInfo> = {},
): string {
  const message = buildOrderSummary(lines, details)
  return `https://wa.me/${brand.whatsappNumber}?text=${encodeURIComponent(message)}`
}

/** Marca que el pedido se abrió en WhatsApp para vaciar el carrito al volver. */
export function markWhatsAppHandoff(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(HANDOFF_KEY, '1')
  } catch {
    // sessionStorage puede no estar disponible en modo privado.
  }
}

/**
 * Devuelve true una sola vez si hay un pedido abierto en WhatsApp pendiente
 * de vaciar. Se consume para no borrar carritos nuevos al volver a la web.
 */
export function consumeWhatsAppHandoff(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const pending = window.sessionStorage.getItem(HANDOFF_KEY) === '1'
    if (pending) window.sessionStorage.removeItem(HANDOFF_KEY)
    return pending
  } catch {
    return false
  }
}
