import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useDialog } from '../hooks/useDialog'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { ArrowLeftIcon } from './Icons'
import { FlowerMark } from './FlowerMark'
import { ProductImage } from './ProductImage'

interface BuilderPageProps {
  title: string
  eyebrow: string
  description?: string
  meta?: string
  imageKey: string | null
  imageAlt: string
  imageFallback?: 'agua'
  mediaContain?: boolean
  price: string
  priceNote?: string
  editMode?: boolean
  tone?: 'purple' | 'cream'
  onClose: () => void
  children: ReactNode
  footer: ReactNode
  className?: string
}

export function BuilderPage({
  title,
  eyebrow,
  description,
  meta,
  imageKey,
  imageAlt,
  imageFallback,
  mediaContain = false,
  price,
  priceNote,
  editMode = false,
  tone = 'purple',
  onClose,
  children,
  footer,
  className = '',
}: BuilderPageProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const timeoutRef = useRef<number | null>(null)
  const [closing, setClosing] = useState(false)
  const reducedMotion = useReducedMotion()
  const headingId = `builder-title-${useId()}`

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const requestClose = useCallback(() => {
    if (closing) return
    if (reducedMotion) {
      onClose()
      return
    }
    setClosing(true)
    timeoutRef.current = window.setTimeout(() => onClose(), 200)
  }, [closing, onClose, reducedMotion])

  useDialog(panelRef, requestClose)

  return createPortal(
    <div
      className={`builder-root builder-root--${tone} ${className}`}
      data-closing={closing || undefined}
    >
      <div
        ref={panelRef}
        className="builder-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        tabIndex={-1}
      >
        <header className="builder-topbar">
          <div className="builder-topbar__inner">
            <button
              type="button"
              className="builder-back"
              onClick={requestClose}
            >
              <ArrowLeftIcon size={18} />
              Menú
            </button>
            <span className="builder-topbar__brand">
              <FlowerMark variant="blue" size={14} />
              Vida Açaí Bar
            </span>
          </div>
        </header>

        <div className="builder-scroll">
          <div className="builder-layout">
            <aside className="builder-summary">
              <div
                className={`builder-summary__media ${mediaContain ? 'builder-summary__media--contain' : ''}`}
              >
                <ProductImage
                  imageKey={imageKey}
                  alt={imageAlt}
                  sizes="(max-width: 899px) 100vw, 380px"
                  widths={[480, 960]}
                  fallback={imageFallback}
                  eager
                />
              </div>
              <div className="builder-summary__body">
                <p className="builder-summary__eyebrow">
                  {editMode ? 'Edita tu pedido' : eyebrow}
                </p>
                <h2 id={headingId} className="builder-summary__title">
                  {title}
                </h2>
                {meta ? <p className="builder-summary__meta">{meta}</p> : null}
                {description ? (
                  <p className="builder-summary__description">{description}</p>
                ) : null}
                <div className="builder-summary__price">
                  <span className="builder-summary__price-label">
                    Precio unitario
                  </span>
                  <strong>{price}</strong>
                  {priceNote ? (
                    <span className="builder-summary__price-note">
                      {priceNote}
                    </span>
                  ) : null}
                </div>
              </div>
            </aside>

            <div className="builder-content">{children}</div>
          </div>
        </div>

        <footer className="builder-footer">
          <div className="builder-footer__inner">{footer}</div>
        </footer>
      </div>
    </div>,
    document.body,
  )
}
