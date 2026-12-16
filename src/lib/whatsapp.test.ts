import { afterEach, describe, expect, it, vi } from 'vitest'
import { buildOrderSummary } from './orderSummary'
import {
  buildWhatsAppUrl,
  consumeWhatsAppHandoff,
  markWhatsAppHandoff,
} from './whatsapp'
import { buildLine } from './cart'

const banana = 'fruta-banano'
const strawberry = 'fruta-frutilla'

function makeLine() {
  const line = buildLine(
    {
      kind: 'bowl',
      sizeId: 'mediano',
      selections: [banana, strawberry],
      quantity: 1,
    },
    'line-whatsapp',
  )
  if (!line) throw new Error('Expected a valid bowl line')
  return line
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('WhatsApp handoff', () => {
  it('builds a wa.me link for the business number with the full order', () => {
    const line = makeLine()
    const url = buildWhatsAppUrl([line])

    expect(url.startsWith('https://wa.me/593985108719?text=')).toBe(true)

    const message = decodeURIComponent(url.split('?text=')[1])
    expect(message).toBe(buildOrderSummary([line]))
    expect(message).toContain('Quiero hacer un pedido de *Vida Açaí Bar*')
    expect(message).toContain(
      '• Precio: $4.50 producto + $0.25 envase = $4.75 c/u',
    )
    expect(message).toContain('*TOTAL: $4.75*')
  })

  it('includes delivery details and charges the fee once', () => {
    const line = makeLine()
    const url = buildWhatsAppUrl([line], {
      note: 'Sin granola',
      fulfillment: 'delivery',
      customer: {
        name: 'Ana',
        address: 'Calle 1',
        reference: '',
        phone: '',
      },
      deliveryFee: 150,
    })
    const message = decodeURIComponent(url.split('?text=')[1])

    expect(message).toContain('*NOTA DEL PEDIDO*')
    expect(message).toContain('Cliente: Ana')
    expect(message).toContain('Dirección: Calle 1')
    expect(message).toContain('Delivery: $1.50')
    expect(message).toContain('*TOTAL: $6.25*')
  })

  it('marks and consumes the pending handoff only once', () => {
    const store = new Map<string, string>()
    vi.stubGlobal('window', {
      sessionStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value)
        },
        removeItem: (key: string) => {
          store.delete(key)
        },
      },
    })

    expect(consumeWhatsAppHandoff()).toBe(false)
    markWhatsAppHandoff()
    expect(consumeWhatsAppHandoff()).toBe(true)
    expect(consumeWhatsAppHandoff()).toBe(false)
  })
})
