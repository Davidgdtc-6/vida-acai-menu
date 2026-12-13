import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useDialog } from '../hooks/useDialog'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { CloseIcon } from './Icons'

type SheetVariant = 'full' | 'bottom' | 'drawer'

interface SheetProps {
  title: string
  subtitle?: string
  variant?: SheetVariant
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  className?: string
  bodyClassName?: string
}

export function Sheet({
  title,
  subtitle,
  variant = 'bottom',
  onClose,
  children,
  footer,
  className = '',
  bodyClassName = '',
}: SheetProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const timeoutRef = useRef<number | null>(null)
  const [closing, setClosing] = useState(false)
  const reducedMotion = useReducedMotion()
  const headingId = `sheet-title-${useId()}`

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
      className={`sheet-root sheet-root--${variant}`}
      data-closing={closing || undefined}
    >
      <div className="sheet-backdrop" onClick={requestClose} aria-hidden="true" />
      <div className="sheet-positioner">
        <div
          ref={panelRef}
          className={`sheet-panel ${className}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby={headingId}
          tabIndex={-1}
        >
          <div className="sheet-handle" aria-hidden="true" />
          <header className="sheet-header">
            <div className="sheet-heading">
              <h2 id={headingId} className="sheet-title">
                {title}
              </h2>
              {subtitle ? <p className="sheet-subtitle">{subtitle}</p> : null}
            </div>
            <button
              type="button"
              className="icon-button sheet-close"
              onClick={requestClose}
              aria-label="Cerrar"
            >
              <CloseIcon size={22} />
            </button>
          </header>
          <div className={`sheet-body ${bodyClassName}`}>{children}</div>
          {footer ? <div className="sheet-footer">{footer}</div> : null}
        </div>
      </div>
    </div>,
    document.body,
  )
}
