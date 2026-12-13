import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react'
import type { ReactNode } from 'react'
import type {
  AddPayload,
  CartLine,
  CustomerInfo,
  Fulfillment,
} from '../types/cart'
import {
  buildLine,
  cartReducer,
  getCartCount,
  lineSignature,
  loadCartState,
  saveCartState,
} from '../lib/cart'
import { getDeliveryFee } from '../lib/order'
import { getCartTotals } from '../lib/pricing'
import type { OrderTotals } from '../lib/pricing'

export interface AddResult {
  added: boolean
  merged: boolean
  lineId?: string
}

interface CartContextValue {
  lines: CartLine[]
  count: number
  totals: OrderTotals
  total: number
  note: string
  fulfillment: Fulfillment
  customer: CustomerInfo
  addItem: (payload: AddPayload) => AddResult
  updateItem: (lineId: string, payload: AddPayload) => boolean
  removeItem: (lineId: string) => void
  setQuantity: (lineId: string, quantity: number) => void
  setNote: (note: string) => void
  setFulfillment: (fulfillment: Fulfillment) => void
  updateCustomer: (patch: Partial<CustomerInfo>) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, loadCartState)

  useEffect(() => {
    saveCartState(state)
  }, [state])

  const addItem = useCallback(
    (payload: AddPayload): AddResult => {
      const line = buildLine(payload)
      if (!line) return { added: false, merged: false }

      const signature = lineSignature(line)
      const existing = state.lines.find(
        (item) => lineSignature(item) === signature,
      )
      dispatch({ type: 'add', line })
      return {
        added: true,
        merged: Boolean(existing),
        lineId: existing?.id ?? line.id,
      }
    },
    [state.lines],
  )

  const updateItem = useCallback(
    (lineId: string, payload: AddPayload): boolean => {
      const line = buildLine(payload)
      if (!line) return false
      dispatch({ type: 'update', lineId, line })
      return true
    },
    [],
  )

  const removeItem = useCallback((lineId: string) => {
    dispatch({ type: 'remove', lineId })
  }, [])

  const setQuantity = useCallback((lineId: string, quantity: number) => {
    dispatch({ type: 'quantity', lineId, quantity })
  }, [])

  const setNote = useCallback((note: string) => {
    dispatch({ type: 'note', note })
  }, [])

  const setFulfillment = useCallback((fulfillment: Fulfillment) => {
    dispatch({ type: 'fulfillment', fulfillment })
  }, [])

  const updateCustomer = useCallback((patch: Partial<CustomerInfo>) => {
    dispatch({ type: 'customer', patch })
  }, [])

  const clearCart = useCallback(() => {
    dispatch({ type: 'clear' })
  }, [])

  const count = useMemo(() => getCartCount(state.lines), [state.lines])
  const totals = useMemo(
    () =>
      getCartTotals(
        state.lines,
        getDeliveryFee(state.fulfillment),
      ),
    [state.lines, state.fulfillment],
  )

  const value = useMemo<CartContextValue>(
    () => ({
      lines: state.lines,
      count,
      totals,
      total: totals.total,
      note: state.note,
      fulfillment: state.fulfillment,
      customer: state.customer,
      addItem,
      updateItem,
      removeItem,
      setQuantity,
      setNote,
      setFulfillment,
      updateCustomer,
      clearCart,
    }),
    [
      state.lines,
      state.note,
      state.fulfillment,
      state.customer,
      count,
      totals,
      addItem,
      updateItem,
      removeItem,
      setQuantity,
      setNote,
      setFulfillment,
      updateCustomer,
      clearCart,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used inside CartProvider')
  }
  return context
}
