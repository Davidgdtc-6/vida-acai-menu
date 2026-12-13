import { describe, expect, it } from 'vitest'
import { buildLine } from './cart'
import { buildOrderSummary, getLineDetailLines } from './orderSummary'
import { formatMoney } from './format'

const banana = 'fruta-banano'
const strawberry = 'fruta-frutilla'

describe('order summary', () => {
  it('formats money in dollars', () => {
    expect(formatMoney(450)).toBe('$4.50')
    expect(formatMoney(0)).toBe('$0.00')
  })

  it('builds a WhatsApp-ready summary with packaging and totals', () => {
    const bowl = buildLine(
      {
        kind: 'bowl',
        sizeId: 'mediano',
        selections: [banana, strawberry, 'fruta-mango', 'fruta-kiwi', 'fruta-pina'],
        quantity: 2,
        note: 'Sin granola y más banano',
      },
      'line-bowl',
    )
    const matcha = buildLine(
      {
        kind: 'option',
        productId: 'matcha-frio-caliente',
        selections: { temperatura: 'frio', leche: 'almendras' },
        quantity: 1,
      },
      'line-matcha',
    )

    if (!bowl || !matcha) throw new Error('Expected valid lines')

    const summary = buildOrderSummary([bowl, matcha])

    expect(summary).toContain(
      '¡Hola! ¿Cómo estás? Quiero hacer un pedido de Vida Açaí Bar:',
    )
    expect(summary).toContain('VIDA AÇAÍ BAR')
    expect(summary).toContain('2 × Açaí bowl Mediano (9 oz) — $10.50')
    expect(summary).toContain('Frutas: Banano, Frutilla, Mango, Kiwi, Piña')
    expect(summary).toContain('Extras: +$0.50')
    expect(summary).toContain('Producto: $4.50 c/u · Envase: $0.25 c/u')
    expect(summary).toContain('Personalización: +$0.50 c/u')
    expect(summary).toContain('Unitario: $5.25')
    expect(summary).toContain('Nota: Sin granola y más banano')
    expect(summary).toContain('Matcha frío o caliente — $5.00')
    expect(summary).toContain('Temperatura: Frío')
    expect(summary).toContain('Leche: Leche de almendras (+$1.00)')
    expect(summary).toContain('Producto: $3.50 c/u · Envase: $0.50 c/u')
    expect(summary).toContain('ENTREGA: Retiro en el local')
    expect(summary).toContain('Productos: $12.50')
    expect(summary).toContain('Personalizaciones: $2.00')
    expect(summary).toContain('Envases: $1.00')
    expect(summary).not.toContain('Delivery:')
    expect(summary).toContain('TOTAL: $15.50')
    expect(summary).toContain(
      'Todos nuestros precios incluyen IVA. No incluyen 10% de servicio.',
    )
    expect(summary).toContain('@vidaacai_bar')
  })

  it('includes the order note and delivery customer data', () => {
    const line = buildLine(
      {
        kind: 'bowl',
        sizeId: 'mediano',
        selections: [banana, strawberry, 'fruta-mango', 'fruta-kiwi'],
        quantity: 1,
      },
      'line-bowl',
    )

    if (!line) throw new Error('Expected a valid bowl line')

    const summary = buildOrderSummary([line], {
      note: 'Por favor, frutas separadas.',
      fulfillment: 'delivery',
      customer: {
        name: 'Ana Pérez',
        address: 'Av. Siempre Viva 123',
        reference: 'Portón negro',
        phone: '099 999 9999',
      },
      deliveryFee: 150,
    })

    expect(summary).toContain('NOTA DEL PEDIDO')
    expect(summary).toContain('Por favor, frutas separadas.')
    expect(summary).toContain('ENTREGA: Delivery a domicilio')
    expect(summary).toContain('Cliente: Ana Pérez')
    expect(summary).toContain('Dirección: Av. Siempre Viva 123')
    expect(summary).toContain('Referencia: Portón negro')
    expect(summary).toContain('Teléfono: 099 999 9999')
    expect(summary).toContain('Delivery: $1.50')
    expect(summary).toContain('TOTAL: $6.25')
  })

  it('omits the note and delivery rows when they are empty', () => {
    const line = buildLine(
      {
        kind: 'pan',
        variantId: '5',
        quantity: 1,
      },
      'line-pan',
    )

    if (!line) throw new Error('Expected a valid pan line')

    const summary = buildOrderSummary([line])
    expect(summary).not.toContain('NOTA DEL PEDIDO')
    expect(summary).not.toContain('Cliente:')
    expect(summary).not.toContain('Delivery:')
    expect(summary).toContain('Productos: $3.00')
    expect(summary).toContain('Envases: $0.25')
    expect(summary).toContain('TOTAL: $3.25')
  })

  it('keeps each product note below its own line', () => {
    const bowl = buildLine(
      {
        kind: 'bowl',
        sizeId: 'mediano',
        selections: [banana, strawberry, 'fruta-mango', 'fruta-kiwi'],
        note: 'Sin fresas',
      },
      'line-bowl',
    )
    const pan = buildLine(
      {
        kind: 'pan',
        variantId: '5',
        note: 'Empacarlos separados',
      },
      'line-pan',
    )

    if (!bowl || !pan) throw new Error('Expected valid lines')

    const summary = buildOrderSummary([bowl, pan])
    const bowlIndex = summary.indexOf('Açaí bowl Mediano (9 oz)')
    const panIndex = summary.indexOf('Pan de yuca · 5 unidades')
    const bowlNoteIndex = summary.indexOf('Nota: Sin fresas')
    const panNoteIndex = summary.indexOf('Nota: Empacarlos separados')

    expect(bowlNoteIndex).toBeGreaterThan(bowlIndex)
    expect(bowlNoteIndex).toBeLessThan(panIndex)
    expect(panNoteIndex).toBeGreaterThan(panIndex)
  })

  it('describes bowl extras and base ingredients', () => {
    const line = buildLine(
      {
        kind: 'bowl',
        sizeId: 'mediano',
        selections: [banana, strawberry, 'fruta-mango', 'fruta-kiwi', 'fruta-pina'],
        quantity: 1,
      },
      'line-bowl',
    )

    if (!line) throw new Error('Expected a valid bowl line')
    const details = getLineDetailLines(line)

    expect(details[0]).toBe('Base: Blend + granola')
    expect(details).toContain('Frutas: Banano, Frutilla, Mango, Kiwi, Piña (extra +$0.50)')
    expect(details).toContain('Extras: +$0.50')
  })

  it('describes water as $1.00 without packaging', () => {
    const water = buildLine(
      { kind: 'option', productId: 'agua', selections: {}, quantity: 1 },
      'line-water',
    )

    if (!water) throw new Error('Expected a valid water line')

    const summary = buildOrderSummary([water])
    expect(summary).toContain('Agua — $1.00')
    expect(summary).toContain('Producto: $1.00 c/u · Sin envase')
    expect(summary).toContain('Envases: $0.00')
    expect(summary).toContain('TOTAL: $1.00')
  })

  it('handles an empty order', () => {
    const summary = buildOrderSummary([])
    expect(summary).toContain('Tu pedido está vacío.')
  })
})
