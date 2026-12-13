import type {
  AddPayload,
  CartLine,
  CartState,
  CustomerInfo,
  Fulfillment,
} from '../types/cart'
import { pan } from '../data/menu'
import {
  createDefaultOrderDetails,
  normalizeCustomer,
  normalizeFulfillment,
  normalizeItemNote,
  normalizeNote,
} from './order'
import {
  calcOptionUnitPrice,
  calcPanUnitPrice,
  getBowlSize,
  getCartTotal,
  getOptionProductById,
  getPanVariant,
  isOptionSelectionComplete,
  normalizeBowlSelections,
  resolveOptionSelections,
  splitBowlSelections,
} from './pricing'

export const CART_STORAGE_KEY = 'vida-acai-cart-v1'
export const CART_STORAGE_VERSION = 1

export type CartAction =
  | { type: 'add'; line: CartLine }
  | { type: 'update'; lineId: string; line: CartLine }
  | { type: 'quantity'; lineId: string; quantity: number }
  | { type: 'remove'; lineId: string }
  | { type: 'note'; note: string }
  | { type: 'fulfillment'; fulfillment: Fulfillment }
  | { type: 'customer'; patch: Partial<CustomerInfo> }
  | { type: 'clear' }

export function createEmptyCartState(): CartState {
  return { lines: [], ...createDefaultOrderDetails() }
}

export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 1
  return Math.min(99, Math.max(1, Math.round(quantity)))
}

function makeId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID()
    }
  } catch {
    // Fall through to the timestamp-based id.
  }
  return `line-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}

export function buildLine(payload: AddPayload, id = makeId()): CartLine | null {
  const quantity = clampQuantity(payload.quantity ?? 1)
  const note = normalizeItemNote(payload.note)

  if (payload.kind === 'bowl') {
    const size = getBowlSize(payload.sizeId)
    if (!size) return null
    const selections = normalizeBowlSelections(payload.selections)
    const { unitPrice } = splitBowlSelections(size.id, selections)
    return {
      id,
      kind: 'bowl',
      productId: 'acai-bowl',
      sizeId: size.id,
      selections,
      quantity,
      note,
      unitPrice,
      packagingFee: size.packagingFee,
    }
  }

  if (payload.kind === 'pan') {
    const variant = getPanVariant(payload.variantId)
    if (!variant) return null
    return {
      id,
      kind: 'pan',
      productId: 'pan-de-yuca',
      variantId: variant.id,
      quantity,
      note,
      unitPrice: calcPanUnitPrice(variant.id),
      packagingFee: pan.packagingFee,
    }
  }

  const product = getOptionProductById(payload.productId)
  if (!product) return null
  const selections = resolveOptionSelections(product, payload.selections)
  if (!isOptionSelectionComplete(product, selections)) return null

  return {
    id,
    kind: 'option',
    productId: product.id,
    selections,
    quantity,
    note,
    unitPrice: calcOptionUnitPrice(product, selections),
    packagingFee: product.packagingFee,
  }
}

export function lineSignature(line: CartLine): string {
  const note = `note:${line.note}`
  if (line.kind === 'bowl') {
    const selections = [...line.selections].sort((a, b) => a.localeCompare(b))
    return `bowl|${line.sizeId}|${selections.join('>')}|${note}`
  }
  if (line.kind === 'pan') {
    return `pan|${line.variantId}|${note}`
  }
  const selections = Object.entries(line.selections)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([groupId, optionId]) => `${groupId}:${optionId}`)
    .join('>')
  return `option|${line.productId}|${selections}|${note}`
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'add': {
      const signature = lineSignature(action.line)
      const existing = state.lines.find((line) => lineSignature(line) === signature)
      if (!existing) {
        return { ...state, lines: [...state.lines, action.line] }
      }
      return {
        ...state,
        lines: state.lines.map((line) =>
          line.id === existing.id
            ? { ...line, quantity: clampQuantity(line.quantity + action.line.quantity) }
            : line,
        ),
      }
    }

    case 'update': {
      const index = state.lines.findIndex((line) => line.id === action.lineId)
      if (index === -1) return state

      const previous = state.lines[index]
      const updated: CartLine = {
        ...action.line,
        id: previous.id,
      }
      const rest = state.lines.filter((line) => line.id !== action.lineId)
      const signature = lineSignature(updated)
      const duplicate = rest.find((line) => lineSignature(line) === signature)

      if (duplicate) {
        return {
          ...state,
          lines: rest.map((line) =>
            line.id === duplicate.id
              ? { ...line, quantity: clampQuantity(line.quantity + updated.quantity) }
              : line,
          ),
        }
      }

      const next = [...rest]
      next.splice(Math.min(index, next.length), 0, updated)
      return { ...state, lines: next }
    }

    case 'quantity':
      return {
        ...state,
        lines: state.lines.map((line) =>
          line.id === action.lineId
            ? { ...line, quantity: clampQuantity(action.quantity) }
            : line,
        ),
      }

    case 'remove':
      return {
        ...state,
        lines: state.lines.filter((line) => line.id !== action.lineId),
      }

    case 'note':
      return { ...state, note: normalizeNote(action.note) }

    case 'fulfillment':
      return { ...state, fulfillment: normalizeFulfillment(action.fulfillment) }

    case 'customer':
      return {
        ...state,
        customer: { ...state.customer, ...action.patch },
      }

    case 'clear':
      return createEmptyCartState()

    default:
      return state
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function hydrateLine(value: unknown): CartLine | null {
  if (!isRecord(value)) return null
  if (typeof value.id !== 'string') return null
  if (typeof value.quantity !== 'number') return null

  if (value.kind === 'bowl') {
    if (typeof value.sizeId !== 'string' || !Array.isArray(value.selections)) return null
    const selections = value.selections.filter(
      (item): item is string => typeof item === 'string',
    )
    return buildLine(
      {
        kind: 'bowl',
        sizeId: value.sizeId,
        selections,
        quantity: value.quantity,
        note: typeof value.note === 'string' ? value.note : '',
      },
      value.id,
    )
  }

  if (value.kind === 'pan') {
    if (typeof value.variantId !== 'string') return null
    return buildLine(
      {
        kind: 'pan',
        variantId: value.variantId,
        quantity: value.quantity,
        note: typeof value.note === 'string' ? value.note : '',
      },
      value.id,
    )
  }

  if (value.kind === 'option') {
    if (typeof value.productId !== 'string' || !isRecord(value.selections)) return null
    const selections: Record<string, string> = {}
    for (const [groupId, optionId] of Object.entries(value.selections)) {
      if (typeof optionId === 'string') selections[groupId] = optionId
    }
    return buildLine(
      {
        kind: 'option',
        productId: value.productId,
        selections,
        quantity: value.quantity,
        note: typeof value.note === 'string' ? value.note : '',
      },
      value.id,
    )
  }

  return null
}

export function loadCartState(): CartState {
  if (typeof window === 'undefined') return createEmptyCartState()
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return createEmptyCartState()
    const parsed: unknown = JSON.parse(raw)
    if (
      !isRecord(parsed) ||
      parsed.version !== CART_STORAGE_VERSION ||
      !Array.isArray(parsed.lines)
    ) {
      return createEmptyCartState()
    }
    const lines = parsed.lines
      .map(hydrateLine)
      .filter((line): line is CartLine => line !== null)
    return {
      lines,
      note: normalizeNote(parsed.note),
      fulfillment: normalizeFulfillment(parsed.fulfillment),
      customer: normalizeCustomer(parsed.customer),
    }
  } catch {
    return createEmptyCartState()
  }
}

export function saveCartState(state: CartState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        version: CART_STORAGE_VERSION,
        lines: state.lines,
        note: state.note,
        fulfillment: state.fulfillment,
        customer: state.customer,
      }),
    )
  } catch {
    // Storage can be unavailable in private mode or when the quota is full.
  }
}

export function getStoredCartPriceTotal(state: CartState): number {
  return getCartTotal(state.lines)
}

export { getCartCount, getCartTotal } from './pricing'
