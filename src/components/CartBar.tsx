import { formatCount, formatMoney } from '../lib/format'
import { ArrowRightIcon } from './Icons'

interface CartBarProps {
  count: number
  total: number
  onOpen: () => void
}

export function CartBar({ count, total, onOpen }: CartBarProps) {
  if (count === 0) return null

  return (
    <div className="cart-bar">
      <button type="button" className="cart-bar__button" onClick={onOpen}>
        <span className="cart-bar__count" aria-hidden="true">
          {count > 99 ? '99+' : count}
        </span>
        <span className="cart-bar__text">
          <span className="cart-bar__title">Ver mi pedido</span>
          <span className="cart-bar__meta">
            {formatCount(count, 'producto', 'productos')}
          </span>
        </span>
        <span className="cart-bar__total">{formatMoney(total)}</span>
        <span className="cart-bar__arrow" aria-hidden="true">
          <ArrowRightIcon size={20} />
        </span>
      </button>
    </div>
  )
}
