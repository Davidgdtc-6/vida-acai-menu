import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function useDialog(
  panelRef: RefObject<HTMLElement | null>,
  onRequestClose: () => void,
) {
  const closeRef = useRef(onRequestClose)

  useEffect(() => {
    closeRef.current = onRequestClose
  }, [onRequestClose])

  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const root = document.getElementById('root')
    const scrollY = window.scrollY
    const body = document.body
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
    const previousBody = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      paddingRight: body.style.paddingRight,
    }
    const previousSheetOpen = body.dataset.sheetOpen
    body.dataset.sheetOpen = 'true'

    body.style.overflow = 'hidden'
    body.style.position = 'fixed'
    body.style.top = `-${scrollY}px`
    body.style.left = '0'
    body.style.right = '0'
    body.style.width = '100%'
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`
    }

    if (root) {
      root.setAttribute('inert', '')
      root.setAttribute('aria-hidden', 'true')
    }

    const focusFirst = () => {
      const first = panel.querySelector<HTMLElement>(FOCUSABLE)
      if (first) {
        first.focus({ preventScroll: true })
      } else {
        panel.focus({ preventScroll: true })
      }
    }

    const frame = window.requestAnimationFrame(focusFirst)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeRef.current()
        return
      }

      if (event.key !== 'Tab') return

      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((element) => element.getClientRects().length > 0)

      if (focusables.length === 0) {
        event.preventDefault()
        panel.focus({ preventScroll: true })
        return
      }

      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement

      if (event.shiftKey) {
        if (active === first || !panel.contains(active)) {
          event.preventDefault()
          last.focus({ preventScroll: true })
        }
      } else if (active === last) {
        event.preventDefault()
        first.focus({ preventScroll: true })
      }
    }

    document.addEventListener('keydown', onKeyDown)

    return () => {
      window.cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKeyDown)
      body.style.overflow = previousBody.overflow
      body.style.position = previousBody.position
      body.style.top = previousBody.top
      body.style.left = previousBody.left
      body.style.right = previousBody.right
      body.style.width = previousBody.width
      body.style.paddingRight = previousBody.paddingRight
      if (previousSheetOpen === undefined) {
        delete body.dataset.sheetOpen
      } else {
        body.dataset.sheetOpen = previousSheetOpen
      }
      if (root) {
        root.removeAttribute('inert')
        root.removeAttribute('aria-hidden')
      }
      window.scrollTo(0, scrollY)
      previouslyFocused?.focus({ preventScroll: true })
    }
  }, [panelRef])
}
