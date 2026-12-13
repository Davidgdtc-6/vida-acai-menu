import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { CheckIcon } from './Icons'

interface ToastProps {
  message: string
  onDone: () => void
}

export function Toast({ message, onDone }: ToastProps) {
  useEffect(() => {
    const timeout = window.setTimeout(onDone, 3000)
    return () => window.clearTimeout(timeout)
  }, [message, onDone])

  return createPortal(
    <div className="toast" role="status" aria-live="polite">
      <span className="toast__icon" aria-hidden="true">
        <CheckIcon size={15} />
      </span>
      <span>{message}</span>
    </div>,
    document.body,
  )
}
