export interface BowlLine {
  id: string
  kind: 'bowl'
  productId: 'acai-bowl'
  sizeId: string
  selections: string[]
  quantity: number
  /** Indicación del cliente solo para esta línea. */
  note: string
  /** Producto + personalizaciones, sin envase. */
  unitPrice: number
  /** Envase para llevar, por unidad. */
  packagingFee: number
}

export interface PanLine {
  id: string
  kind: 'pan'
  productId: 'pan-de-yuca'
  variantId: string
  quantity: number
  /** Indicación del cliente solo para esta línea. */
  note: string
  /** Precio del producto, sin envase. */
  unitPrice: number
  /** Envase para llevar, por unidad. */
  packagingFee: number
}

export interface OptionLine {
  id: string
  kind: 'option'
  productId: string
  selections: Record<string, string>
  quantity: number
  /** Indicación del cliente solo para esta línea. */
  note: string
  /** Producto + personalizaciones, sin envase. */
  unitPrice: number
  /** Envase para llevar, por unidad. */
  packagingFee: number
}

export type CartLine = BowlLine | PanLine | OptionLine

export type AddPayload =
  | { kind: 'bowl'; sizeId: string; selections: string[]; quantity?: number; note?: string }
  | { kind: 'pan'; variantId: string; quantity?: number; note?: string }
  | {
      kind: 'option'
      productId: string
      selections: Record<string, string>
      quantity?: number
      note?: string
    }

export type Fulfillment = 'pickup' | 'delivery'

export interface CustomerInfo {
  name: string
  address: string
  reference: string
  phone: string
}

/** Datos del pedido que no dependen de las líneas. */
export interface OrderDetails {
  note: string
  fulfillment: Fulfillment
  customer: CustomerInfo
}

export interface OrderInfo extends OrderDetails {
  deliveryFee: number
}

export interface CartState extends OrderDetails {
  lines: CartLine[]
}
