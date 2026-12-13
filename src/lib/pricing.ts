import { bowl, drinks, pan, waffle } from '../data/menu'
import type {
  BowlSize,
  Ingredient,
  IngredientCategory,
  OptionGroup,
  OptionProduct,
  OptionValue,
  PanVariant,
} from '../types/menu'
import type { CartLine } from '../types/cart'

export interface BowlSelectionState {
  size: BowlSize
  selected: Ingredient[]
  included: Ingredient[]
  extras: Ingredient[]
  includedCount: number
  extraCount: number
  extraTotal: number
  remaining: number
  unitPrice: number
}

export interface SelectionGroup {
  category: IngredientCategory
  included: Ingredient[]
  extras: Ingredient[]
}

export function getBowlSize(sizeId: string): BowlSize | undefined {
  return bowl.sizes.find((size) => size.id === sizeId)
}

export function getIngredient(id: string): Ingredient | undefined {
  return bowl.ingredients.find((ingredient) => ingredient.id === id)
}

export function getIngredientCategory(id: string): IngredientCategory | undefined {
  return bowl.ingredientCategories.find((category) => category.id === id)
}

export function normalizeBowlSelections(ids: string[]): string[] {
  const seen = new Set<string>()
  return ids.filter((id) => {
    if (seen.has(id)) return false
    if (!getIngredient(id)) return false
    seen.add(id)
    return true
  })
}

export function splitBowlSelections(
  sizeId: string,
  selectionIds: string[],
): BowlSelectionState {
  const size = getBowlSize(sizeId) ?? bowl.sizes[0]
  const selected = normalizeBowlSelections(selectionIds).map(
    (id) => getIngredient(id) as Ingredient,
  )
  const included = selected.slice(0, size.included)
  const extras = selected.slice(size.included)
  const extraTotal = extras.reduce(
    (total, ingredient) =>
      total + (getIngredientCategory(ingredient.categoryId)?.extraPrice ?? 0),
    0,
  )

  return {
    size,
    selected,
    included,
    extras,
    includedCount: included.length,
    extraCount: extras.length,
    extraTotal,
    remaining: Math.max(0, size.included - selected.length),
    unitPrice: size.price + extraTotal,
  }
}

export function getBowlSelectionGroups(
  sizeId: string,
  selectionIds: string[],
): SelectionGroup[] {
  const state = splitBowlSelections(sizeId, selectionIds)
  return bowl.ingredientCategories.map((category) => ({
    category,
    included: state.included.filter((ingredient) => ingredient.categoryId === category.id),
    extras: state.extras.filter((ingredient) => ingredient.categoryId === category.id),
  }))
}

export function getOptionProductById(id: string): OptionProduct | undefined {
  if (waffle.id === id) return waffle
  return drinks.find((product) => product.id === id)
}

export function getPanVariant(variantId: string): PanVariant | undefined {
  return pan.variants.find((variant) => variant.id === variantId)
}

export function getOptionValue(
  product: OptionProduct,
  groupId: string,
  optionId: string,
): OptionValue | undefined {
  return product.optionGroups
    .find((group) => group.id === groupId)
    ?.options.find((option) => option.id === optionId)
}

export function resolveOptionSelections(
  product: OptionProduct,
  selections: Record<string, string>,
): Record<string, string> {
  const resolved: Record<string, string> = {}

  for (const group of product.optionGroups) {
    const candidate = selections[group.id]
    if (candidate && group.options.some((option) => option.id === candidate)) {
      resolved[group.id] = candidate
      continue
    }

    if (
      group.defaultOptionId &&
      group.options.some((option) => option.id === group.defaultOptionId)
    ) {
      resolved[group.id] = group.defaultOptionId
    }
  }

  return resolved
}

export function isOptionSelectionComplete(
  product: OptionProduct,
  selections: Record<string, string>,
): boolean {
  const resolved = resolveOptionSelections(product, selections)
  return product.optionGroups.every(
    (group) => !group.required || Boolean(resolved[group.id]),
  )
}

export function getMissingRequiredGroup(
  product: OptionProduct,
  selections: Record<string, string>,
): OptionGroup | undefined {
  const resolved = resolveOptionSelections(product, selections)
  return product.optionGroups.find(
    (group) => group.required && !resolved[group.id],
  )
}

export function calcOptionUnitPrice(
  product: OptionProduct,
  selections: Record<string, string>,
): number {
  const resolved = resolveOptionSelections(product, selections)
  let total = product.basePrice

  for (const group of product.optionGroups) {
    const option = group.options.find((item) => item.id === resolved[group.id])
    if (option) total += option.priceDelta
  }

  return total
}

export interface SelectedOptionLabel {
  groupId: string
  groupLabel: string
  optionId: string
  optionLabel: string
  priceDelta: number
}

export function getSelectedOptionLabels(
  product: OptionProduct,
  selections: Record<string, string>,
): SelectedOptionLabel[] {
  const resolved = resolveOptionSelections(product, selections)
  const labels: SelectedOptionLabel[] = []

  for (const group of product.optionGroups) {
    const option = group.options.find((item) => item.id === resolved[group.id])
    if (!option) continue
    labels.push({
      groupId: group.id,
      groupLabel: group.label,
      optionId: option.id,
      optionLabel: option.label,
      priceDelta: option.priceDelta,
    })
  }

  return labels
}

export function calcPanUnitPrice(variantId: string): number {
  return getPanVariant(variantId)?.price ?? 0
}

/** Precio del producto sin personalizaciones ni envase. */
export function getLineBaseUnitPrice(line: CartLine): number {
  if (line.kind === 'bowl') {
    return getBowlSize(line.sizeId)?.price ?? line.unitPrice
  }
  if (line.kind === 'pan') {
    return getPanVariant(line.variantId)?.price ?? line.unitPrice
  }
  return getOptionProductById(line.productId)?.basePrice ?? line.unitPrice
}

/** Envase para llevar de una unidad. */
export function getLinePackagingFee(line: CartLine): number {
  return line.packagingFee
}

/** Extras y opciones que se suman al precio base, por unidad. */
export function getLineCustomizationUnitPrice(line: CartLine): number {
  return Math.max(0, line.unitPrice - getLineBaseUnitPrice(line))
}

/** Producto + personalizaciones + envase, por unidad. */
export function getLineUnitTotal(line: CartLine): number {
  return line.unitPrice + getLinePackagingFee(line)
}

/** Subtotal de una línea, con cantidad y envase incluidos. */
export function getLineSubtotal(line: CartLine): number {
  return getLineUnitTotal(line) * line.quantity
}

export function getCartCount(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + line.quantity, 0)
}

export interface OrderTotals {
  /** Precio base de los productos. */
  products: number
  /** Extras y opciones personalizadas. */
  customizations: number
  /** Envases, multiplicados por unidad. */
  packaging: number
  /** Delivery cobrado una sola vez por pedido. */
  delivery: number
  total: number
}

/**
 * Único punto de cálculo económico del pedido. El delivery se recibe ya
 * resuelto para no duplicar la regla de retiro vs. envío.
 */
export function getCartTotals(lines: CartLine[], delivery = 0): OrderTotals {
  const totals = lines.reduce(
    (accumulator, line) => {
      const quantity = line.quantity
      accumulator.products += getLineBaseUnitPrice(line) * quantity
      accumulator.customizations += getLineCustomizationUnitPrice(line) * quantity
      accumulator.packaging += getLinePackagingFee(line) * quantity
      return accumulator
    },
    { products: 0, customizations: 0, packaging: 0 },
  )

  const subtotal = totals.products + totals.customizations + totals.packaging
  const deliveryFee = Math.max(0, delivery)

  return {
    ...totals,
    delivery: deliveryFee,
    total: subtotal + deliveryFee,
  }
}

/** Total del carrito (productos + personalizaciones + envases). */
export function getCartTotal(lines: CartLine[]): number {
  return getCartTotals(lines).total
}
