import { useCallback, useEffect, useRef, useState } from 'react'
import { AcaiSection } from './components/AcaiSection'
import { CartBar } from './components/CartBar'
import { CartSheet } from './components/CartSheet'
import { CategoryNav } from './components/CategoryNav'
import { BowlCustomizer } from './components/BowlCustomizer'
import { DrinksSection } from './components/DrinksSection'
import { Header } from './components/Header'
import { LandingScreen } from './components/LandingScreen'
import { OptionsSheet } from './components/OptionsSheet'
import { OrderLoader } from './components/OrderLoader'
import { PanSection } from './components/PanSection'
import { PanVariantSheet } from './components/PanVariantSheet'
import { SiteFooter } from './components/SiteFooter'
import { Toast } from './components/Toast'
import { WaffleSection } from './components/WaffleSection'
import { useCart } from './context/CartContext'
import { categories, waffle } from './data/menu'
import { useReducedMotion } from './hooks/useReducedMotion'
import { getOptionProductById } from './lib/pricing'
import { consumeWhatsAppHandoff } from './lib/whatsapp'
import type { CartLine } from './types/cart'
import type { CategoryId, OptionProduct } from './types/menu'

interface BowlDraft {
  mode: 'add' | 'edit'
  lineId?: string
  sizeId?: string
  selections?: string[]
  quantity?: number
  note?: string
  returnToCart?: boolean
}

interface PanDraft {
  mode: 'add' | 'edit'
  lineId?: string
  variantId?: string
  quantity?: number
  note?: string
  returnToCart?: boolean
}

interface OptionsDraft {
  mode: 'add' | 'edit'
  lineId?: string
  productId: string
  selections?: Record<string, string>
  quantity?: number
  note?: string
  returnToCart?: boolean
}

interface ToastState {
  id: number
  message: string
}

/** La transición alcanza a mostrar la animación del pedido sin demorar de más. */
const ORDER_LOADER_MS = 1600
const ORDER_LOADER_REDUCED_MS = 320

function getInitialCategory(): CategoryId | null {
  if (typeof window === 'undefined') return null
  const hash = window.location.hash.replace('#', '')
  return categories.some((category) => category.id === hash)
    ? (hash as CategoryId)
    : null
}

export default function App() {
  const { count, total, addItem, updateItem, clearCart } = useCart()
  const reducedMotion = useReducedMotion()
  const [activeCategory, setActiveCategory] = useState<CategoryId | null>(
    getInitialCategory,
  )
  const [cartOpen, setCartOpen] = useState(false)
  const [orderLoading, setOrderLoading] = useState(false)
  const [bowlDraft, setBowlDraft] = useState<BowlDraft | null>(null)
  const [panDraft, setPanDraft] = useState<PanDraft | null>(null)
  const [optionsDraft, setOptionsDraft] = useState<OptionsDraft | null>(null)
  const [toast, setToast] = useState<ToastState | null>(null)
  const toastId = useRef(0)
  const orderTimer = useRef<number | null>(null)
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    return () => {
      if (orderTimer.current !== null) {
        window.clearTimeout(orderTimer.current)
      }
    }
  }, [])

  const showToast = useCallback((message: string) => {
    toastId.current += 1
    setToast({ id: toastId.current, message })
  }, [])

  const closeToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    const clearAfterWhatsApp = () => {
      if (document.visibilityState !== 'visible') return
      if (!consumeWhatsAppHandoff()) return
      const hadItems = count > 0
      clearCart()
      setCartOpen(false)
      if (hadItems) {
        showToast('Pedido abierto en WhatsApp. Tu carrito se vació.')
      }
    }

    clearAfterWhatsApp()
    document.addEventListener('visibilitychange', clearAfterWhatsApp)
    window.addEventListener('focus', clearAfterWhatsApp)
    window.addEventListener('pageshow', clearAfterWhatsApp)

    return () => {
      document.removeEventListener('visibilitychange', clearAfterWhatsApp)
      window.removeEventListener('focus', clearAfterWhatsApp)
      window.removeEventListener('pageshow', clearAfterWhatsApp)
    }
  }, [clearCart, count, showToast])

  useEffect(() => {
    const target = activeCategory ? `#${activeCategory}` : ''
    if (window.location.hash !== target) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}${target}`,
      )
    }
  }, [activeCategory])

  const scrollToMenu = useCallback(() => {
    window.requestAnimationFrame(() => {
      mainRef.current?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      })
    })
  }, [reducedMotion])

  const handleCategoryChange = (id: CategoryId) => {
    if (id === activeCategory) return
    setActiveCategory(id)
    scrollToMenu()
  }

  const handleBackToMenu = () => {
    setActiveCategory(null)
    setToast(null)
    window.requestAnimationFrame(() => {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? 'auto' : 'smooth',
      })
    })
  }

  const openCart = () => {
    if (orderTimer.current !== null) {
      window.clearTimeout(orderTimer.current)
      orderTimer.current = null
    }
    setOrderLoading(false)
    setToast(null)
    setCartOpen(true)
  }

  const openOrder = () => {
    setToast(null)
    if (orderLoading || cartOpen || orderTimer.current !== null) return
    if (count === 0) {
      setCartOpen(true)
      return
    }
    setOrderLoading(true)
    orderTimer.current = window.setTimeout(
      () => {
        orderTimer.current = null
        setOrderLoading(false)
        setCartOpen(true)
      },
      reducedMotion ? ORDER_LOADER_REDUCED_MS : ORDER_LOADER_MS,
    )
  }

  const closeOtherSheets = () => {
    setToast(null)
    setCartOpen(false)
    setPanDraft(null)
    setOptionsDraft(null)
  }

  const openBowl = () => {
    closeOtherSheets()
    setBowlDraft({ mode: 'add' })
  }

  const openPan = (variantId?: string) => {
    closeOtherSheets()
    setBowlDraft(null)
    setPanDraft({ mode: 'add', variantId })
  }

  const openOptions = (
    product: OptionProduct,
    selections?: Record<string, string>,
  ) => {
    closeOtherSheets()
    setBowlDraft(null)
    setOptionsDraft({ mode: 'add', productId: product.id, selections })
  }

  const openWaffle = () => {
    openOptions(waffle)
  }

  const handleEditLine = (line: CartLine) => {
    setToast(null)
    setCartOpen(false)
    if (line.kind === 'bowl') {
      setBowlDraft({
        mode: 'edit',
        lineId: line.id,
        sizeId: line.sizeId,
        selections: line.selections,
        quantity: line.quantity,
        note: line.note,
        returnToCart: true,
      })
      return
    }
    if (line.kind === 'pan') {
      setPanDraft({
        mode: 'edit',
        lineId: line.id,
        variantId: line.variantId,
        quantity: line.quantity,
        note: line.note,
        returnToCart: true,
      })
      return
    }
    setOptionsDraft({
      mode: 'edit',
      lineId: line.id,
      productId: line.productId,
      selections: line.selections,
      quantity: line.quantity,
      note: line.note,
      returnToCart: true,
    })
  }

  const handleBowlSave = (payload: {
    sizeId: string
    selections: string[]
    quantity: number
    note: string
  }) => {
    if (!bowlDraft) return
    const addPayload = { kind: 'bowl' as const, ...payload }
    let ok = true
    let merged = false

    if (bowlDraft.mode === 'edit' && bowlDraft.lineId) {
      ok = updateItem(bowlDraft.lineId, addPayload)
    } else {
      const result = addItem(addPayload)
      ok = result.added
      merged = result.merged
    }

    if (!ok) {
      showToast('No pudimos actualizar el pedido. Inténtalo otra vez.')
      return
    }

    if (bowlDraft.mode === 'add') {
      showToast(merged ? 'Se sumó a tu pedido.' : 'Açaí bowl agregado.')
    }
    const returnToCart = Boolean(bowlDraft.returnToCart)
    setBowlDraft(null)
    if (returnToCart) setCartOpen(true)
  }

  const handlePanSave = (payload: {
    variantId: string
    quantity: number
    note: string
  }) => {
    if (!panDraft) return
    const addPayload = { kind: 'pan' as const, ...payload }
    let ok = true
    let merged = false

    if (panDraft.mode === 'edit' && panDraft.lineId) {
      ok = updateItem(panDraft.lineId, addPayload)
    } else {
      const result = addItem(addPayload)
      ok = result.added
      merged = result.merged
    }

    if (!ok) {
      showToast('No pudimos actualizar el pedido. Inténtalo otra vez.')
      return
    }

    if (panDraft.mode === 'add') {
      showToast(merged ? 'Se sumó a tu pedido.' : 'Pan de yuca agregado.')
    }
    const returnToCart = Boolean(panDraft.returnToCart)
    setPanDraft(null)
    if (returnToCart) setCartOpen(true)
  }

  const handleOptionsSave = (payload: {
    selections: Record<string, string>
    quantity: number
    note: string
  }) => {
    if (!optionsDraft) return
    const addPayload = {
      kind: 'option' as const,
      productId: optionsDraft.productId,
      ...payload,
    }
    let ok = true
    let merged = false

    if (optionsDraft.mode === 'edit' && optionsDraft.lineId) {
      ok = updateItem(optionsDraft.lineId, addPayload)
    } else {
      const result = addItem(addPayload)
      ok = result.added
      merged = result.merged
    }

    if (!ok) {
      showToast('No pudimos actualizar el pedido. Inténtalo otra vez.')
      return
    }

    if (optionsDraft.mode === 'add') {
      showToast(merged ? 'Se sumó a tu pedido.' : 'Agregado al pedido.')
    }
    const returnToCart = Boolean(optionsDraft.returnToCart)
    setOptionsDraft(null)
    if (returnToCart) setCartOpen(true)
  }

  const optionsProduct = optionsDraft
    ? getOptionProductById(optionsDraft.productId)
    : undefined

  return (
    <div className={`app ${count > 0 ? 'app--cart' : ''} ${activeCategory ? '' : 'app--landing'}`}>
      <a className="skip-link" href="#menu">
        Saltar al menú
      </a>

      <Header
        count={count}
        onOpenCart={openCart}
        onGoHome={handleBackToMenu}
      />

      {activeCategory ? (
        <CategoryNav
          categories={categories}
          active={activeCategory}
          onChange={handleCategoryChange}
        />
      ) : null}

      <main
        id="menu"
        className={`menu-main ${activeCategory ? '' : 'menu-main--landing'}`}
        ref={mainRef}
      >
        {activeCategory ? (
          <>
            <AcaiSection
              active={activeCategory === 'acai'}
              onOpenBowl={openBowl}
            />
            <PanSection active={activeCategory === 'pan'} onOpenPan={openPan} />
            <WaffleSection
              active={activeCategory === 'waffle'}
              onOpenWaffle={openWaffle}
            />
            <DrinksSection
              active={activeCategory === 'bebidas'}
              onOpenDrink={openOptions}
            />
          </>
        ) : (
          <LandingScreen onSelect={handleCategoryChange} />
        )}
      </main>

      <SiteFooter />

      <CartBar count={count} total={total} onOpen={openOrder} />

      {orderLoading ? <OrderLoader /> : null}

      {cartOpen ? (
        <CartSheet
          onClose={() => setCartOpen(false)}
          onEditLine={handleEditLine}
        />
      ) : null}

      {bowlDraft ? (
        <BowlCustomizer
          mode={bowlDraft.mode}
          initialSizeId={bowlDraft.sizeId}
          initialSelections={bowlDraft.selections}
          initialQuantity={bowlDraft.quantity}
          initialNote={bowlDraft.note}
          onClose={() => setBowlDraft(null)}
          onSave={handleBowlSave}
        />
      ) : null}

      {panDraft ? (
        <PanVariantSheet
          mode={panDraft.mode}
          initialVariantId={panDraft.variantId}
          initialQuantity={panDraft.quantity}
          initialNote={panDraft.note}
          onClose={() => setPanDraft(null)}
          onSave={handlePanSave}
        />
      ) : null}

      {optionsDraft && optionsProduct ? (
        <OptionsSheet
          product={optionsProduct}
          mode={optionsDraft.mode}
          initialSelections={optionsDraft.selections}
          initialQuantity={optionsDraft.quantity}
          initialNote={optionsDraft.note}
          onClose={() => setOptionsDraft(null)}
          onSave={handleOptionsSave}
        />
      ) : null}

      {toast ? (
        <Toast key={toast.id} message={toast.message} onDone={closeToast} />
      ) : null}
    </div>
  )
}
