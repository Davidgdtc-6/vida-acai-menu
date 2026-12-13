import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CartLine } from '../types/cart'
import {
  buildLine,
  cartReducer,
  clampQuantity,
  createEmptyCartState,
  getCartCount,
  getCartTotal,
  lineSignature,
  loadCartState,
  saveCartState,
} from './cart'

const banana = 'fruta-banano'
const strawberry = 'fruta-frutilla'
const mango = 'fruta-mango'

function bowlLine(
  selections: string[],
  id = 'line-1',
  sizeId = 'mediano',
  quantity = 1,
): CartLine {
  const line = buildLine(
    { kind: 'bowl', sizeId, selections, quantity },
    id,
  )
  if (!line) throw new Error('Expected a valid bowl line')
  return line
}

function stateWith(lines: CartLine[]) {
  return { ...createEmptyCartState(), lines }
}

describe('buildLine', () => {
  it('builds a bowl with a computed unit price', () => {
    const line = buildLine(
      {
        kind: 'bowl',
        sizeId: 'mediano',
        selections: [banana, strawberry, mango, 'fruta-kiwi', 'fruta-pina'],
        quantity: 2,
      },
      'line-a',
    )

    expect(line).toMatchObject({
      id: 'line-a',
      kind: 'bowl',
      sizeId: 'mediano',
      quantity: 2,
      unitPrice: 500,
      packagingFee: 25,
    })
  })

  it('rejects unknown products and incomplete required options', () => {
    expect(
      buildLine({ kind: 'option', productId: 'nope', selections: {} }),
    ).toBeNull()
    expect(
      buildLine({
        kind: 'option',
        productId: 'matcha-frio-caliente',
        selections: { leche: 'regular' },
      }),
    ).toBeNull()
    expect(
      buildLine({
        kind: 'option',
        productId: 'matcha-frio-caliente',
        selections: { temperatura: 'frio', leche: 'almendras' },
      }),
    ).toMatchObject({ unitPrice: 450 })
  })

  it('stores a normalized note on the line', () => {
    const line = buildLine(
      {
        kind: 'bowl',
        sizeId: 'mediano',
        selections: [banana],
        note: '  Sin   granola  ',
      },
      'line-note',
    )

    expect(line).toMatchObject({ note: 'Sin granola' })
  })

  it('clamps quantities between 1 and 99', () => {
    expect(clampQuantity(0)).toBe(1)
    expect(clampQuantity(-3)).toBe(1)
    expect(clampQuantity(3.6)).toBe(4)
    expect(clampQuantity(500)).toBe(99)
    expect(clampQuantity(Number.NaN)).toBe(1)
  })
})

describe('cart signatures', () => {
  it('treats the same bowl selection in a different order as the same line', () => {
    const first = bowlLine([banana, strawberry, mango], 'a')
    const second = bowlLine([mango, banana, strawberry], 'b')

    expect(lineSignature(first)).toBe(lineSignature(second))
  })

  it('keeps different bowl configurations separate', () => {
    const first = bowlLine([banana, strawberry, mango], 'a')
    const second = bowlLine([banana, strawberry], 'b')

    expect(lineSignature(first)).not.toBe(lineSignature(second))
  })

  it('keeps equal products with different notes as separate lines', () => {
    const plain = bowlLine([banana], 'a')
    const withNote = buildLine(
      {
        kind: 'bowl',
        sizeId: 'mediano',
        selections: [banana],
        note: 'Sin granola',
      },
      'b',
    )

    if (!withNote) throw new Error('Expected a valid bowl line')

    expect(lineSignature(plain)).not.toBe(lineSignature(withNote))
    expect(plain.note).toBe('')
    expect(withNote.note).toBe('Sin granola')

    const state = cartReducer(
      stateWith([plain]),
      { type: 'add', line: withNote },
    )
    expect(state.lines).toHaveLength(2)
    expect(state.lines.map((line) => line.note)).toEqual(['', 'Sin granola'])
  })

  it('merges equal products only when their notes also match', () => {
    const first = buildLine(
      { kind: 'pan', variantId: '5', note: 'Empacarlos separados' },
      'a',
    )
    const second = buildLine(
      { kind: 'pan', variantId: '5', note: 'Empacarlos separados', quantity: 2 },
      'b',
    )

    if (!first || !second) throw new Error('Expected valid pan lines')

    const state = cartReducer(stateWith([first]), {
      type: 'add',
      line: second,
    })

    expect(state.lines).toHaveLength(1)
    expect(state.lines[0]).toMatchObject({
      quantity: 3,
      note: 'Empacarlos separados',
    })
  })
})

describe('cartReducer', () => {
  it('merges equal lines and increments the quantity', () => {
    const first = bowlLine([banana, strawberry], 'a')
    const second = bowlLine([strawberry, banana], 'b', 'mediano', 2)

    const state = cartReducer(
      stateWith([first]),
      { type: 'add', line: second },
    )

    expect(state.lines).toHaveLength(1)
    expect(state.lines[0].quantity).toBe(3)
  })

  it('adds separate lines for different configurations', () => {
    const first = bowlLine([banana], 'a')
    const second = bowlLine([strawberry], 'b')

    const state = cartReducer(
      stateWith([first]),
      { type: 'add', line: second },
    )

    expect(state.lines).toHaveLength(2)
  })

  it('updates a line, including its quantity', () => {
    const first = bowlLine([banana], 'a')
    const updated = bowlLine([banana, strawberry], 'x', 'grande', 3)

    const state = cartReducer(
      stateWith([first]),
      { type: 'update', lineId: 'a', line: updated },
    )

    expect(state.lines[0]).toMatchObject({
      id: 'a',
      sizeId: 'grande',
      quantity: 3,
      unitPrice: 575,
    })
  })

  it('merges an edit into an existing duplicate line', () => {
    const first = bowlLine([banana], 'a')
    const second = bowlLine([strawberry], 'b')
    const updated = bowlLine([banana], 'x', 'mediano', 2)

    const state = cartReducer(
      stateWith([first, second]),
      { type: 'update', lineId: 'b', line: updated },
    )

    expect(state.lines).toHaveLength(1)
    expect(state.lines[0]).toMatchObject({ id: 'a', quantity: 3 })
  })

  it('removes lines and clears the cart', () => {
    const first = bowlLine([banana], 'a')
    const second = bowlLine([strawberry], 'b')
    const removed = cartReducer(
      stateWith([first, second]),
      { type: 'remove', lineId: 'a' },
    )

    expect(removed.lines.map((line) => line.id)).toEqual(['b'])
    expect(cartReducer(removed, { type: 'clear' })).toEqual(createEmptyCartState())
  })

  it('computes count and total, including packaging', () => {
    const first = bowlLine([banana], 'a', 'mediano', 2)
    const second = bowlLine([strawberry], 'b', 'grande', 1)

    expect(getCartCount([first, second])).toBe(3)
    expect(getCartTotal([first, second])).toBe(450 * 2 + 25 * 2 + 575 + 25)
  })
})

describe('cart persistence', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function stubStorage(initial: Record<string, string> = {}) {
    const store = new Map(Object.entries(initial))
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value)
        },
        removeItem: (key: string) => {
          store.delete(key)
        },
      },
    })
    return store
  }

  it('returns an empty cart when there is no browser storage', () => {
    expect(loadCartState()).toEqual(createEmptyCartState())
  })

  it('persists lines, note, fulfillment and customer', () => {
    stubStorage()
    const line = buildLine(
      {
        kind: 'bowl',
        sizeId: 'mediano',
        selections: [banana],
        note: 'Sin fresas',
      },
      'a',
    )
    if (!line) throw new Error('Expected a valid bowl line')

    const state = {
      ...stateWith([line]),
      note: 'Menos granola',
      fulfillment: 'delivery' as const,
      customer: {
        name: 'Ana',
        address: 'Av. Siempre Viva 123',
        reference: 'Portón negro',
        phone: '0999999999',
      },
    }

    saveCartState(state)
    const loaded = loadCartState()

    expect(loaded.note).toBe('Menos granola')
    expect(loaded.fulfillment).toBe('delivery')
    expect(loaded.customer).toMatchObject({
      name: 'Ana',
      address: 'Av. Siempre Viva 123',
      reference: 'Portón negro',
    })
    expect(loaded.lines[0]).toMatchObject({
      packagingFee: 25,
      note: 'Sin fresas',
    })
  })

  it('recalculates packaging on carts saved by older versions', () => {
    stubStorage({
      'vida-acai-cart-v1': JSON.stringify({
        version: 1,
        lines: [
          {
            id: 'old-line',
            kind: 'bowl',
            productId: 'acai-bowl',
            sizeId: 'mediano',
            selections: [banana],
            quantity: 1,
            unitPrice: 450,
          },
        ],
      }),
    })

    const loaded = loadCartState()
    expect(loaded.lines[0]).toMatchObject({
      unitPrice: 450,
      packagingFee: 25,
    })
    expect(loaded.fulfillment).toBe('pickup')
    expect(loaded.note).toBe('')
  })
})
