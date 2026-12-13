import { useEffect, useId, useRef, useState } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { MAX_ITEM_NOTE_LENGTH, normalizeItemNote } from '../lib/order'
import { EditIcon, PlusIcon } from './Icons'

interface ItemNoteProps {
  note: string
  onChange: (note: string) => void
}

/**
 * Nota corta para una sola línea del pedido. Se muestra al final del
 * configurador para que el cliente pueda pedir ajustes del producto.
 */
export function ItemNote({ note, onChange }: ItemNoteProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(note)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const focusOnOpen = useRef(false)
  const reducedMotion = useReducedMotion()
  const inputId = useId()
  const hintId = useId()
  const hasNote = note.trim().length > 0

  useEffect(() => {
    if (!editing || !focusOnOpen.current) return
    focusOnOpen.current = false
    inputRef.current?.focus({ preventScroll: true })
    inputRef.current?.setSelectionRange(note.length, note.length)
    sectionRef.current?.scrollIntoView({
      block: 'nearest',
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }, [editing, note.length, reducedMotion])

  const openEditor = () => {
    setDraft(note)
    focusOnOpen.current = true
    setEditing(true)
  }

  const saveNote = () => {
    onChange(normalizeItemNote(draft))
    setEditing(false)
  }

  const removeNote = () => {
    setDraft('')
    onChange('')
    setEditing(false)
  }

  return (
    <section
      ref={sectionRef}
      className="builder-section item-note"
      aria-labelledby={`${inputId}-title`}
    >
      <div className="builder-section__head">
        <span className="step-badge item-note__badge" aria-hidden="true">
          <EditIcon size={14} />
        </span>
        <div>
          <h3 id={`${inputId}-title`}>Nota para este producto</h3>
          <p id={hintId}>
            {hasNote
              ? 'Se incluirá junto a este producto en tu pedido.'
              : 'Pide un ajuste solo para este producto.'}
          </p>
        </div>
        {hasNote ? <span className="builder-section__tag">Con nota</span> : null}
      </div>

      {editing ? (
        <div className="item-note__editor">
          <label className="sr-only" htmlFor={inputId}>
            Nota para este producto
          </label>
          <textarea
            ref={inputRef}
            id={inputId}
            className="item-note__input"
            rows={3}
            value={draft}
            maxLength={MAX_ITEM_NOTE_LENGTH}
            placeholder="Ej.: sin fresas, sin granola, salsa aparte…"
            aria-describedby={hintId}
            onChange={(event) => setDraft(event.target.value)}
          />
          <div className="item-note__foot">
            <span className="item-note__count">
              {draft.length}/{MAX_ITEM_NOTE_LENGTH}
            </span>
            <div className="item-note__actions">
              {hasNote || draft.length > 0 ? (
                <button type="button" className="text-button" onClick={removeNote}>
                  Quitar
                </button>
              ) : null}
              <button
                type="button"
                className="text-button item-note__done"
                onClick={saveNote}
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      ) : hasNote ? (
        <div className="item-note__summary">
          <p className="item-note__preview">{note}</p>
          <div className="item-note__actions">
            <button type="button" className="text-button" onClick={openEditor}>
              <EditIcon size={14} />
              Editar
            </button>
            <button type="button" className="text-button" onClick={removeNote}>
              Quitar
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="item-note__toggle" onClick={openEditor}>
          <PlusIcon size={14} />
          Agregar una nota
        </button>
      )}
    </section>
  )
}
