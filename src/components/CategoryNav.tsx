import { useEffect, useRef } from 'react'
import type { KeyboardEvent } from 'react'
import type { Category, CategoryId } from '../types/menu'
import { useReducedMotion } from '../hooks/useReducedMotion'

interface CategoryNavProps {
  categories: Category[]
  active: CategoryId
  onChange: (id: CategoryId) => void
}

export function CategoryNav({ categories, active, onChange }: CategoryNavProps) {
  const listRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const index = categories.findIndex((category) => category.id === active)
    const list = listRef.current
    const tab = tabRefs.current[index]
    if (!list || !tab) return

    const target = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2
    list.scrollTo({
      left: Math.max(0, target),
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }, [active, categories, reducedMotion])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = categories.findIndex((category) => category.id === active)
    const lastIndex = categories.length - 1
    let nextIndex: number | null = null

    if (event.key === 'ArrowRight') nextIndex = currentIndex === lastIndex ? 0 : currentIndex + 1
    if (event.key === 'ArrowLeft') nextIndex = currentIndex === 0 ? lastIndex : currentIndex - 1
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = lastIndex

    if (nextIndex === null) return
    event.preventDefault()
    onChange(categories[nextIndex].id)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <nav className="category-nav" aria-label="Categorías del menú">
      <div className="category-nav__inner">
        <div
          className="category-nav__list"
          role="tablist"
          aria-label="Categorías del menú"
          ref={listRef}
          onKeyDown={handleKeyDown}
        >
          {categories.map((category, index) => {
            const selected = category.id === active
            return (
              <button
                key={category.id}
                ref={(element) => {
                  tabRefs.current[index] = element
                }}
                type="button"
                role="tab"
                id={`tab-${category.id}`}
                aria-selected={selected}
                aria-controls={`panel-${category.id}`}
                tabIndex={selected ? 0 : -1}
                className="cat-tab"
                onClick={() => onChange(category.id)}
              >
                {category.tabLabel}
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
