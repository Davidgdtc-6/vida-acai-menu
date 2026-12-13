import { describe, expect, it } from 'vitest'
import { bowl, drinks, pan, waffle } from '../data/menu'
import { buildLine } from './cart'
import {
  calcOptionUnitPrice,
  calcPanUnitPrice,
  getCartTotals,
  getLineBaseUnitPrice,
  getLineCustomizationUnitPrice,
  getLinePackagingFee,
  getLineSubtotal,
  getLineUnitTotal,
  getMissingRequiredGroup,
  isOptionSelectionComplete,
  normalizeBowlSelections,
  resolveOptionSelections,
  splitBowlSelections,
} from './pricing'

const banana = 'fruta-banano'
const strawberry = 'fruta-frutilla'
const mango = 'fruta-mango'
const blueberry = 'fruta-arandanos'
const kiwi = 'fruta-kiwi'
const nutella = 'crema-nutella'

describe('bowl pricing', () => {
  it('charges the medium size with four included ingredients', () => {
    const state = splitBowlSelections('mediano', [
      banana,
      strawberry,
      mango,
      blueberry,
    ])

    expect(state.size.price).toBe(450)
    expect(state.includedCount).toBe(4)
    expect(state.extraCount).toBe(0)
    expect(state.extraTotal).toBe(0)
    expect(state.unitPrice).toBe(450)
    expect(state.remaining).toBe(0)
  })

  it('charges $0.50 for each ingredient beyond the included count', () => {
    const state = splitBowlSelections('mediano', [
      banana,
      strawberry,
      mango,
      blueberry,
      kiwi,
      nutella,
    ])

    expect(state.includedCount).toBe(4)
    expect(state.extraCount).toBe(2)
    expect(state.extraTotal).toBe(100)
    expect(state.unitPrice).toBe(550)
  })

  it('uses five included ingredients for the large size', () => {
    const state = splitBowlSelections('grande', [
      banana,
      strawberry,
      mango,
      blueberry,
      kiwi,
      nutella,
    ])

    expect(state.size.price).toBe(575)
    expect(state.includedCount).toBe(5)
    expect(state.extraCount).toBe(1)
    expect(state.unitPrice).toBe(625)
  })

  it('ignores unknown and duplicate ingredients', () => {
    const state = splitBowlSelections('mediano', [
      banana,
      banana,
      'no-existe',
      strawberry,
    ])

    expect(state.selected.map((ingredient) => ingredient.id)).toEqual([
      banana,
      strawberry,
    ])
    expect(normalizeBowlSelections([banana, banana, 'no-existe'])).toEqual([
      banana,
    ])
  })

  it('keeps the selection order so the first ingredients stay included', () => {
    const state = splitBowlSelections('mediano', [
      nutella,
      kiwi,
      banana,
      strawberry,
      mango,
    ])

    expect(state.included.map((ingredient) => ingredient.id)).toEqual([
      nutella,
      kiwi,
      banana,
      strawberry,
    ])
    expect(state.extras.map((ingredient) => ingredient.id)).toEqual([mango])
  })

  it('exposes the original bowl sizes', () => {
    expect(bowl.sizes.map((size) => size.id)).toEqual(['mediano', 'grande'])
    expect(bowl.sizes[1].included).toBe(5)
  })
})

describe('option pricing', () => {
  it('resolves the waffle defaults', () => {
    const resolved = resolveOptionSelections(waffle, {})
    expect(resolved).toEqual({
      preparacion: 'normal',
      helado: 'sin-helado',
    })
    expect(calcOptionUnitPrice(waffle, {})).toBe(550)
  })

  it('adds the extra ice cream to the waffle', () => {
    expect(
      calcOptionUnitPrice(waffle, {
        preparacion: 'troceado',
        helado: 'helado-acai',
      }),
    ).toBe(700)
  })

  it('requires a temperature for the classic matcha', () => {
    expect(isOptionSelectionComplete(waffle, {})).toBe(true)
    const matcha = {
      ...waffle,
      id: 'matcha-test',
      optionGroups: [
        {
          id: 'temperatura',
          label: 'Temperatura',
          required: true,
          options: [
            { id: 'frio', label: 'Frío', priceDelta: 0 },
            { id: 'caliente', label: 'Caliente', priceDelta: 0 },
          ],
        },
      ],
    }

    expect(isOptionSelectionComplete(matcha, {})).toBe(false)
    expect(getMissingRequiredGroup(matcha, {})?.label).toBe('Temperatura')
    expect(calcOptionUnitPrice(matcha, { temperatura: 'frio' })).toBe(550)
  })

  it('calculates pan package prices', () => {
    expect(calcPanUnitPrice('5')).toBe(300)
    expect(calcPanUnitPrice('8')).toBe(500)
    expect(calcPanUnitPrice('10')).toBe(600)
    expect(calcPanUnitPrice('nope')).toBe(0)
  })
})

describe('packaging and order totals', () => {
  const bowlLine = buildLine(
    {
      kind: 'bowl',
      sizeId: 'mediano',
      selections: [banana, strawberry, mango, blueberry, kiwi],
      quantity: 2,
    },
    'line-bowl',
  )
  const waffleLine = buildLine(
    { kind: 'option', productId: 'waffle-proteico', selections: {}, quantity: 1 },
    'line-waffle',
  )
  const panLine = buildLine(
    { kind: 'pan', variantId: '5', quantity: 1 },
    'line-pan',
  )
  const drinkLine = buildLine(
    { kind: 'option', productId: 'matcha-frio-caliente', selections: { temperatura: 'frio' }, quantity: 1 },
    'line-drink',
  )
  const waterLine = buildLine(
    { kind: 'option', productId: 'agua', selections: {}, quantity: 2 },
    'line-water',
  )

  if (!bowlLine || !waffleLine || !panLine || !drinkLine || !waterLine) {
    throw new Error('Expected valid lines')
  }

  it('configures the packaging fee per product and variant', () => {
    expect(bowl.sizes.map((size) => size.packagingFee)).toEqual([25, 25])
    expect(pan.packagingFee).toBe(25)
    expect(waffle.packagingFee).toBe(50)
    expect(
      drinks
        .filter((drink) => drink.id !== 'agua')
        .every((drink) => drink.packagingFee === 50),
    ).toBe(true)
    expect(drinks.find((drink) => drink.id === 'agua')?.basePrice).toBe(100)
    expect(drinks.find((drink) => drink.id === 'agua')?.packagingFee).toBe(0)
    expect(bowl.sizes.map((size) => size.price)).toEqual([450, 575])
  })

  it('gives every bowl ingredient a visual emoji', () => {
    expect(bowl.ingredients.every((ingredient) => ingredient.emoji.length > 0)).toBe(
      true,
    )
  })

  it('keeps personalizations apart from packaging', () => {
    expect(getLineBaseUnitPrice(bowlLine)).toBe(450)
    expect(getLineCustomizationUnitPrice(bowlLine)).toBe(50)
    expect(getLinePackagingFee(bowlLine)).toBe(25)
    expect(getLineUnitTotal(bowlLine)).toBe(525)
    expect(getLineSubtotal(bowlLine)).toBe(1050)
  })

  it('multiplies packaging by quantity and charges delivery once', () => {
    const totals = getCartTotals([bowlLine, waffleLine, panLine, drinkLine], 150)
    expect(totals.products).toBe(450 * 2 + 550 + 300 + 350)
    expect(totals.customizations).toBe(50 * 2)
    expect(totals.packaging).toBe(25 * 2 + 50 + 25 + 50)
    expect(totals.delivery).toBe(150)
    expect(totals.total).toBe(
      totals.products + totals.customizations + totals.packaging + 150,
    )
  })

  it('does not charge delivery for pickup', () => {
    const totals = getCartTotals([bowlLine, waffleLine], 0)
    expect(totals.delivery).toBe(0)
    expect(totals.total).toBe(450 * 2 + 50 * 2 + 25 * 2 + 550 + 50)
  })

  it('sells water at $1.00 final without packaging', () => {
    expect(getLineBaseUnitPrice(waterLine)).toBe(100)
    expect(getLinePackagingFee(waterLine)).toBe(0)
    expect(getLineSubtotal(waterLine)).toBe(200)

    const totals = getCartTotals([waterLine], 0)
    expect(totals.products).toBe(200)
    expect(totals.packaging).toBe(0)
    expect(totals.total).toBe(200)
  })
})
