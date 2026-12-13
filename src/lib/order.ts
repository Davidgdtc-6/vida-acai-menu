import { brand } from '../data/brand'
import type { CustomerInfo, Fulfillment, OrderDetails } from '../types/cart'

export const MAX_NOTE_LENGTH = 500
export const MAX_ITEM_NOTE_LENGTH = 200

export function createEmptyCustomer(): CustomerInfo {
  return { name: '', address: '', reference: '', phone: '' }
}

export function createDefaultOrderDetails(): OrderDetails {
  return {
    note: '',
    fulfillment: 'pickup',
    customer: createEmptyCustomer(),
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function normalizeNote(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value.slice(0, MAX_NOTE_LENGTH)
}

/** Nota corta de una línea: sin saltos ni espacios repetidos. */
export function normalizeItemNote(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_ITEM_NOTE_LENGTH)
}

export function normalizeFulfillment(value: unknown): Fulfillment {
  return value === 'delivery' ? 'delivery' : 'pickup'
}

export function normalizeCustomer(value: unknown): CustomerInfo {
  const customer = createEmptyCustomer()
  if (!isRecord(value)) return customer
  if (typeof value.name === 'string') customer.name = value.name.slice(0, 120)
  if (typeof value.address === 'string') customer.address = value.address.slice(0, 300)
  if (typeof value.reference === 'string') {
    customer.reference = value.reference.slice(0, 200)
  }
  if (typeof value.phone === 'string') customer.phone = value.phone.slice(0, 40)
  return customer
}

export interface DeliveryErrors {
  name?: string
  address?: string
}

/** El nombre y la dirección son obligatorios solo para delivery. */
export function validateDeliveryCustomer(customer: CustomerInfo): DeliveryErrors {
  const errors: DeliveryErrors = {}
  if (!customer.name.trim()) {
    errors.name = 'Escribe el nombre de quien recibe el pedido.'
  }
  if (!customer.address.trim()) {
    errors.address = 'Escribe la dirección completa de entrega.'
  }
  return errors
}

export function isDeliveryCustomerComplete(customer: CustomerInfo): boolean {
  return Object.keys(validateDeliveryCustomer(customer)).length === 0
}

export function getFulfillmentLabel(fulfillment: Fulfillment): string {
  return fulfillment === 'delivery' ? 'Delivery a domicilio' : 'Retiro en el local'
}

/** Retiro no cobra envío; delivery cobra una sola vez el valor configurado. */
export function getDeliveryFee(
  fulfillment: Fulfillment,
  configuredFee: number = brand.deliveryFee,
): number {
  return fulfillment === 'delivery' ? configuredFee : 0
}

/** Texto de una línea para nombre, dirección, referencia y teléfono. */
export function toSingleLine(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export function hasOrderNote(details: Pick<OrderDetails, 'note'>): boolean {
  return details.note.trim().length > 0
}
