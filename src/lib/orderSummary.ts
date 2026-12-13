import { brand } from '../data/brand'
import { bowl, pan } from '../data/menu'
import type { CartLine, CustomerInfo, OrderInfo } from '../types/cart'
import { formatMoney } from './format'
import {
  createEmptyCustomer,
  getFulfillmentLabel,
  hasOrderNote,
  toSingleLine,
} from './order'
import {
  getBowlSelectionGroups,
  getBowlSize,
  getCartTotals,
  getLineBaseUnitPrice,
  getLineCustomizationUnitPrice,
  getLinePackagingFee,
  getLineSubtotal,
  getLineUnitTotal,
  getOptionProductById,
  getPanVariant,
  getSelectedOptionLabels,
} from './pricing'

export function getLineTitle(line: CartLine): string {
  if (line.kind === 'bowl') {
    const size = getBowlSize(line.sizeId)
    return size
      ? `${bowl.shortName} ${size.name} (${size.oz})`
      : bowl.shortName
  }

  if (line.kind === 'pan') {
    const variant = getPanVariant(line.variantId)
    return variant ? `${pan.name} · ${variant.units} unidades` : pan.name
  }

  return getOptionProductById(line.productId)?.name ?? 'Producto'
}

export function getLineDetailLines(line: CartLine): string[] {
  if (line.kind === 'bowl') {
    const groups = getBowlSelectionGroups(line.sizeId, line.selections)
    const details: string[] = [`Base: ${bowl.base}`]

    for (const group of groups) {
      if (group.included.length === 0 && group.extras.length === 0) continue
      const names = [
        ...group.included.map((ingredient) => ingredient.name),
        ...group.extras.map((ingredient) => {
          const price = group.category.extraPrice
          return price > 0
            ? `${ingredient.name} (extra +${formatMoney(price)})`
            : `${ingredient.name} (extra)`
        }),
      ]
      details.push(`${group.category.name}: ${names.join(', ')}`)
    }

    if (line.selections.length === 0) {
      details.push('Sin ingredientes seleccionados')
    }

    const extrasTotal = groups.reduce(
      (total, group) => total + group.extras.length * group.category.extraPrice,
      0,
    )
    if (extrasTotal > 0) {
      details.push(`Extras: +${formatMoney(extrasTotal)}`)
    }

    return details
  }

  if (line.kind === 'option') {
    const product = getOptionProductById(line.productId)
    if (!product) return []
    return getSelectedOptionLabels(product, line.selections).map((label) => {
      const delta =
        label.priceDelta > 0 ? ` (+${formatMoney(label.priceDelta)})` : ''
      return `${label.groupLabel}: ${label.optionLabel}${delta}`
    })
  }

  return []
}

function buildCustomerLines(customer: CustomerInfo): string[] {
  const lines = [`Cliente: ${toSingleLine(customer.name)}`]
  lines.push(`Dirección: ${toSingleLine(customer.address)}`)
  const reference = toSingleLine(customer.reference)
  if (reference) lines.push(`Referencia: ${reference}`)
  const phone = toSingleLine(customer.phone)
  if (phone) lines.push(`Teléfono: ${phone}`)
  return lines
}

export function buildOrderSummary(
  lines: CartLine[],
  details: Partial<OrderInfo> = {},
): string {
  const fulfillment = details.fulfillment ?? 'pickup'
  const customer = details.customer ?? createEmptyCustomer()
  const note = details.note ?? ''
  const deliveryFee = details.deliveryFee ?? brand.deliveryFee
  const totals = getCartTotals(
    lines,
    fulfillment === 'delivery' ? deliveryFee : 0,
  )
  const divider = '--------------------------------'
  const greeting = `¡Hola! ¿Cómo estás? Quiero hacer un pedido de ${brand.name}:`

  if (lines.length === 0) {
    return [greeting, divider, 'Tu pedido está vacío.'].join('\n')
  }

  const body = lines
    .map((line) => {
      const subtotal = getLineSubtotal(line)
      const unitTotal = getLineUnitTotal(line)
      const basePrice = getLineBaseUnitPrice(line)
      const customization = getLineCustomizationUnitPrice(line)
      const packaging = getLinePackagingFee(line)
      const parts = [
        `${line.quantity} × ${getLineTitle(line)} — ${formatMoney(subtotal)}`,
        ...getLineDetailLines(line).map((detail) => `   ${detail}`),
        `   Producto: ${formatMoney(basePrice)} c/u${
          packaging > 0 ? ` · Envase: ${formatMoney(packaging)} c/u` : ' · Sin envase'
        }`,
      ]
      if (line.note) {
        parts.push(`   Nota: ${line.note}`)
      }
      if (customization > 0) {
        parts.push(`   Personalización: +${formatMoney(customization)} c/u`)
      }
      if (line.quantity > 1) {
        parts.push(`   Unitario: ${formatMoney(unitTotal)}`)
      }
      return parts.join('\n')
    })
    .join('\n\n')

  const sections = [greeting, '', `PEDIDO · ${brand.name.toUpperCase()}`, divider, body]

  if (hasOrderNote({ note })) {
    sections.push(divider, 'NOTA DEL PEDIDO', note.trim())
  }

  sections.push(
    divider,
    fulfillment === 'delivery'
      ? `ENTREGA: ${getFulfillmentLabel('delivery')}`
      : `ENTREGA: ${getFulfillmentLabel('pickup')}`,
  )

  if (fulfillment === 'delivery') {
    sections.push(...buildCustomerLines(customer))
  }

  sections.push(
    divider,
    `Productos: ${formatMoney(totals.products)}`,
    `Personalizaciones: ${formatMoney(totals.customizations)}`,
    `Envases: ${formatMoney(totals.packaging)}`,
  )

  if (fulfillment === 'delivery') {
    sections.push(`Delivery: ${formatMoney(totals.delivery)}`)
  }

  sections.push(
    `TOTAL: ${formatMoney(totals.total)}`,
    brand.taxNote,
    brand.handle,
  )

  return sections.join('\n')
}
