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
      const included = group.included.map((ingredient) => ingredient.name)
      const extras = group.extras.map((ingredient) => ingredient.name)

      if (included.length > 0) {
        details.push(`${group.category.name}: ${included.join(', ')}`)
      }

      if (extras.length > 0) {
        const extraLabel =
          group.category.extraPrice > 0
            ? `${group.category.name} extra (+${formatMoney(group.category.extraPrice)})`
            : `${group.category.name} extra`
        details.push(`${extraLabel}: ${extras.join(', ')}`)
      }
    }

    if (line.selections.length === 0) {
      details.push('Sin ingredientes seleccionados')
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

function buildLinePrice(
  basePrice: number,
  customization: number,
  packaging: number,
  unitTotal: number,
): string {
  if (customization === 0 && packaging === 0) {
    return `• Precio: ${formatMoney(unitTotal)} c/u`
  }

  const parts = [`${formatMoney(basePrice)} producto`]
  if (customization > 0) {
    parts.push(`${formatMoney(customization)} extras`)
  }
  if (packaging > 0) {
    parts.push(`${formatMoney(packaging)} envase`)
  }

  return `• Precio: ${parts.join(' + ')} = ${formatMoney(unitTotal)} c/u`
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
  const divider = '━━━━━━━━━━━━━━━'
  const greeting = `¡Hola! 👋 Quiero hacer un pedido de *${brand.name}*.`

  if (lines.length === 0) {
    return [greeting, '', 'Tu pedido está vacío.'].join('\n')
  }

  const body = lines
    .map((line, index) => {
      const subtotal = getLineSubtotal(line)
      const unitTotal = getLineUnitTotal(line)
      const basePrice = getLineBaseUnitPrice(line)
      const customization = getLineCustomizationUnitPrice(line)
      const packaging = getLinePackagingFee(line)
      const parts = [
        `*${index + 1}) ${getLineTitle(line)} × ${line.quantity}*`,
        ...getLineDetailLines(line).map((detail) => `• ${detail}`),
      ]

      if (line.note) {
        parts.push(`• Nota: ${line.note}`)
      }

      parts.push(
        buildLinePrice(basePrice, customization, packaging, unitTotal),
        `• Total: *${formatMoney(subtotal)}*`,
      )

      return parts.join('\n')
    })
    .join('\n\n')

  const sections = [
    greeting,
    '',
    `*PEDIDO · ${brand.name.toUpperCase()}*`,
    divider,
    body,
  ]

  if (hasOrderNote({ note })) {
    sections.push('', divider, '*NOTA DEL PEDIDO*', note.trim())
  }

  sections.push('', divider, '*ENTREGA*')
  if (fulfillment === 'delivery') {
    sections.push(
      getFulfillmentLabel('delivery'),
      ...buildCustomerLines(customer),
    )
  } else {
    sections.push(getFulfillmentLabel('pickup'))
  }

  sections.push(
    '',
    divider,
    '*RESUMEN DE PAGO*',
    `Productos: ${formatMoney(totals.products)}`,
  )

  if (totals.customizations > 0) {
    sections.push(`Personalizaciones: ${formatMoney(totals.customizations)}`)
  }
  if (totals.packaging > 0) {
    sections.push(`Envases: ${formatMoney(totals.packaging)}`)
  }
  if (fulfillment === 'delivery') {
    sections.push(`Delivery: ${formatMoney(totals.delivery)}`)
  }

  sections.push(
    `*TOTAL: ${formatMoney(totals.total)}*`,
    '',
    brand.taxNote,
    brand.handle,
  )

  return sections.join('\n')
}
