import { assetUrl } from '../lib/assets'
import { CartIcon } from './Icons'

interface HeaderProps {
  count: number
  onOpenCart: () => void
  onGoHome: () => void
}

export function Header({ count, onOpenCart, onGoHome }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <button
          type="button"
          className="brand brand--home"
          onClick={onGoHome}
          aria-label="Menú de Vida Açaí Bar, ir al inicio"
        >
          <img
            className="brand__logo"
            src={assetUrl('images/logo-vida-white.png')}
            width={1007}
            height={560}
            alt=""
          />
          <span className="brand__script" aria-hidden="true">
            menú
          </span>
        </button>

        <button type="button" className="header-cart" onClick={onOpenCart}>
          <span className="header-cart__icon">
            <CartIcon size={20} />
            {count > 0 ? (
              <span className="header-cart__badge">
                {count > 99 ? '99+' : count}
              </span>
            ) : null}
          </span>
          <span className="header-cart__label">Pedido</span>
        </button>
      </div>
    </header>
  )
}
