import { describe, expect, it } from 'vitest'
import {
  createEmptyCustomer,
  getDeliveryFee,
  getFulfillmentLabel,
  MAX_ITEM_NOTE_LENGTH,
  MAX_NOTE_LENGTH,
  normalizeCustomer,
  normalizeFulfillment,
  normalizeItemNote,
  normalizeNote,
  validateDeliveryCustomer,
} from './order'

describe('delivery validation', () => {
  it('requires name and address for delivery', () => {
    const errors = validateDeliveryCustomer(createEmptyCustomer())
    expect(errors.name).toBeTruthy()
    expect(errors.address).toBeTruthy()
  })

  it('ignores whitespace-only values', () => {
    const errors = validateDeliveryCustomer({
      name: '   ',
      address: '\n ',
      reference: '',
      phone: '',
    })
    expect(errors.name).toBeTruthy()
    expect(errors.address).toBeTruthy()
  })

  it('accepts a complete customer without requiring the optional fields', () => {
    expect(
      validateDeliveryCustomer({
        name: 'Ana',
        address: 'Calle 1',
        reference: '',
        phone: '',
      }),
    ).toEqual({})
  })
})

describe('delivery fee', () => {
  it('charges only for delivery and once per order', () => {
    expect(getDeliveryFee('pickup')).toBe(0)
    expect(getDeliveryFee('delivery')).toBe(150)
    expect(getDeliveryFee('delivery', 250)).toBe(250)
  })

  it('labels both fulfillment modes', () => {
    expect(getFulfillmentLabel('pickup')).toBe('Retiro en el local')
    expect(getFulfillmentLabel('delivery')).toBe('Delivery a domicilio')
  })
})

describe('order data normalization', () => {
  it('falls back to pickup and an empty customer', () => {
    expect(normalizeFulfillment('nope')).toBe('pickup')
    expect(normalizeFulfillment('delivery')).toBe('delivery')
    expect(normalizeCustomer(null)).toEqual(createEmptyCustomer())
    expect(normalizeCustomer({ name: 'Ana' }).name).toBe('Ana')
  })

  it('caps the note length', () => {
    const note = 'a'.repeat(MAX_NOTE_LENGTH + 50)
    expect(normalizeNote(note)).toHaveLength(MAX_NOTE_LENGTH)
    expect(normalizeNote(42)).toBe('')
  })

  it('normalizes and caps notes for individual products', () => {
    expect(normalizeItemNote('  Sin   fresas\n y sin granola  ')).toBe(
      'Sin fresas y sin granola',
    )
    expect(normalizeItemNote(42)).toBe('')
    const note = 'a'.repeat(MAX_ITEM_NOTE_LENGTH + 20)
    expect(normalizeItemNote(note)).toHaveLength(MAX_ITEM_NOTE_LENGTH)
  })
})
