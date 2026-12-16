import { useState } from 'react'
import { categories } from '../data/menu'
import type { OptionProduct } from '../types/menu'
import { formatMoney } from '../lib/format'
import {
  calcOptionUnitPrice,
  getMissingRequiredGroup,
  resolveOptionSelections,
} from '../lib/pricing'
import { BuilderPage } from './BuilderPage'
import { ItemNote } from './ItemNote'
import { QuantityStepper } from './QuantityStepper'

interface OptionsSheetProps {
  product: OptionProduct
  mode: 'add' | 'edit'
  initialSelections?: Record<string, string>
  initialQuantity?: number
  initialNote?: string
  onClose: () => void
  onSave: (payload: {
    selections: Record<string, string>
    quantity: number
    note: string
  }) => void
}

export function OptionsSheet({
  product,
  mode,
  initialSelections,
  initialQuantity = 1,
  initialNote = '',
  onClose,
  onSave,
}: OptionsSheetProps) {
  const [selections, setSelections] = useState<Record<string, string>>(() =>
    resolveOptionSelections(product, initialSelections ?? {}),
  )
  const [quantity, setQuantity] = useState(initialQuantity)
  const [note, setNote] = useState(initialNote)

  const missing = getMissingRequiredGroup(product, selections)
  const unitPrice = calcOptionUnitPrice(product, selections)
  const unitTotal = unitPrice + product.packagingFee
  const total = unitTotal * quantity
  const category = categories.find((item) => item.id === product.categoryId)
  const hasGroups = product.optionGroups.length > 0
  const hasIngredients = Boolean(product.ingredients?.length)

  const choose = (groupId: string, optionId: string) => {
    setSelections((current) => ({ ...current, [groupId]: optionId }))
  }

  return (
    <BuilderPage
      title={product.name}
      eyebrow={category?.name ?? 'Menú'}
      description={product.description}
      meta={
        product.optionsHint ??
        (hasGroups ? 'Personaliza tu pedido' : 'Listo para agregar')
      }
      imageKey={product.image}
      imageAlt={product.imageAlt}
      imageFallback={product.fallback}
      mediaContain={product.id === 'agua'}
      price={formatMoney(unitPrice)}
      priceNote={
        product.packagingFee > 0
          ? `Envase +${formatMoney(product.packagingFee)} c/u`
          : 'Sin costo de envase'
      }
      editMode={mode === 'edit'}
      tone={product.categoryId === 'waffle' ? 'cream' : 'purple'}
      onClose={onClose}
      footer={
        <div className="sheet-buy">
          <div className="sheet-buy__row">
            <div className="sheet-buy__total">
              <span className="sheet-buy__label">Total</span>
              <strong className="sheet-buy__price">{formatMoney(total)}</strong>
              <span className="sheet-buy__meta">
                {product.packagingFee > 0
                  ? `${formatMoney(unitPrice)} + ${formatMoney(product.packagingFee)} envase c/u`
                  : `${formatMoney(unitPrice)} c/u · sin envase`}
              </span>
            </div>
            <QuantityStepper
              value={quantity}
              onChange={(value) =>
                setQuantity(Math.min(99, Math.max(1, value)))
              }
              label={`Cantidad de ${product.name}`}
            />
          </div>
          {missing ? (
            <p className="sheet-buy__hint">
              Elige {missing.label.toLowerCase()} para continuar.
            </p>
          ) : null}
          <button
            type="button"
            className="btn btn--primary btn--block"
            onClick={() => onSave({ selections, quantity, note })}
            disabled={Boolean(missing)}
          >
            {mode === 'edit' ? 'Guardar cambios' : 'Agregar al pedido'}
            <span className="btn__price">{formatMoney(total)}</span>
          </button>
        </div>
      }
    >
      {product.optionGroups.map((group, index) => (
        <section key={group.id} className="builder-section">
          <div className="builder-section__head">
            <span className="step-badge">{index + 1}</span>
            <div>
              <h3>{group.label}</h3>
              <p>
                {group.required
                  ? 'Elige una opción para continuar.'
                  : 'Opcional, si quieres cambiar lo sugerido.'}
              </p>
            </div>
            <span className="builder-section__tag">
              {group.required ? 'Requerido' : 'Opcional'}
            </span>
          </div>
          <div className="option-grid" role="group" aria-label={group.label}>
            {group.options.map((option) => {
              const selected = selections[group.id] === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  className="option-choice"
                  data-selected={selected || undefined}
                  aria-pressed={selected}
                  onClick={() => choose(group.id, option.id)}
                >
                  <span className="option-choice__label">{option.label}</span>
                  {option.priceDelta > 0 ? (
                    <span className="option-choice__price">
                      +{formatMoney(option.priceDelta)}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </section>
      ))}

      {!hasGroups ? (
        <section className="builder-section">
          <div className="builder-section__head">
            <span className="step-badge">1</span>
            <div>
              <h3>Listo para agregar</h3>
              <p>
                Este producto no necesita personalización. Elige la cantidad en
                la barra inferior.
              </p>
            </div>
          </div>
          <p className="builder-note builder-note--inline">
            {product.packagingFee > 0
              ? `Incluye envase de ${formatMoney(product.packagingFee)} por unidad.`
              : 'Sin costo de envase. Precio final por unidad.'}
          </p>
        </section>
      ) : null}

      {hasIngredients ? (
        <section className="builder-section option-group--ingredients">
          <div className="builder-section__head">
            <span className="step-badge">
              {product.optionGroups.length + 1}
            </span>
            <div>
              <h3>Lleva</h3>
              <p>Estos ingredientes ya vienen incluidos.</p>
            </div>
            <span className="builder-section__tag">Incluido</span>
          </div>
          <ul className="tag-strip option-ingredients">
            {product.ingredients?.map((ingredient) => (
              <li key={ingredient.name} className="tag-strip__item">
                <span className="ingredient-emoji" aria-hidden="true">
                  {ingredient.emoji}
                </span>
                {ingredient.name}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <ItemNote note={note} onChange={setNote} />
    </BuilderPage>
  )
}
