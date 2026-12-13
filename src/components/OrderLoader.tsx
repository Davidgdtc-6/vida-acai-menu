import { useEffect } from 'react'
import { BowlIcon, CartIcon, CheckIcon, CupIcon, WaffleIcon } from './Icons'

export function OrderLoader() {
  useEffect(() => {
    const body = document.body
    const previousOverflow = body.style.overflow
    const previousPadding = body.style.paddingRight
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth

    body.style.overflow = 'hidden'
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`
    }

    return () => {
      body.style.overflow = previousOverflow
      body.style.paddingRight = previousPadding
    }
  }, [])

  return (
    <div
      className="order-loader"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="order-loader__inner">
        <div className="order-loader__scene" aria-hidden="true">
          <span className="order-loader__halo" />
          <span className="order-loader__item order-loader__item--bowl">
            <BowlIcon size={18} />
          </span>
          <span className="order-loader__item order-loader__item--waffle">
            <WaffleIcon size={17} />
          </span>
          <span className="order-loader__item order-loader__item--drink">
            <CupIcon size={17} />
          </span>
          <span className="order-loader__bag">
            <CartIcon size={40} />
            <span className="order-loader__check">
              <CheckIcon size={12} />
            </span>
          </span>
        </div>
        <p className="order-loader__title">Armando tu pedido</p>
        <p className="order-loader__subtitle">
          Acomodamos tus productos y preparamos el resumen.
        </p>
        <div className="order-loader__bar" aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  )
}
