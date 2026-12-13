import { useState } from 'react'
import { bowl } from '../data/menu'
import { formatMoney } from '../lib/format'
import { getBowlSize, splitBowlSelections } from '../lib/pricing'
import { BuilderPage } from './BuilderPage'
import { CheckIcon, PlusIcon } from './Icons'
import { ItemNote } from './ItemNote'
import { QuantityStepper } from './QuantityStepper'

interface BowlCustomizerProps {
  mode: 'add' | 'edit'
  initialSizeId?: string
  initialSelections?: string[]
  initialQuantity?: number
  initialNote?: string
  onClose: () => void
  onSave: (payload: {
    sizeId: string
    selections: string[]
    quantity: number
    note: string
  }) => void
}

export function BowlCustomizer({
  mode,
  initialSizeId,
  initialSelections = [],
  initialQuantity = 1,
  initialNote = '',
  onClose,
  onSave,
}: BowlCustomizerProps) {
  const [sizeId, setSizeId] = useState(
    () => getBowlSize(initialSizeId ?? '')?.id ?? bowl.sizes[0].id,
  )
  const [selections, setSelections] = useState<string[]>(initialSelections)
  const [quantity, setQuantity] = useState(initialQuantity)
  const [note, setNote] = useState(initialNote)

  const state = splitBowlSelections(sizeId, selections)
  const includedIds = new Set(state.included.map((ingredient) => ingredient.id))
  const extrasIds = new Set(state.extras.map((ingredient) => ingredient.id))
  const packagingFee = state.size.packagingFee
  const unitTotal = state.unitPrice + packagingFee
  const total = unitTotal * quantity

  const toggleIngredient = (id: string) => {
    setSelections((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    )
  }

  const progressHint =
    state.remaining > 0
      ? `Te ${state.remaining === 1 ? 'queda 1 incluido' : `quedan ${state.remaining} incluidos`} sin costo.`
      : state.extraCount > 0
        ? `${state.extraCount} extra${state.extraCount === 1 ? '' : 's'} · +${formatMoney(state.extraTotal)}`
        : 'Completaste tus ingredientes incluidos.'

  return (
    <BuilderPage
      title={mode === 'edit' ? 'Edita tu bowl' : 'Arma tu bowl'}
      eyebrow="Açaí Bowls"
      description={bowl.description}
      meta={`${state.size.name} · ${state.size.oz} · ${state.size.included} ingredientes incluidos`}
      imageKey={bowl.image}
      imageAlt={bowl.imageAlt}
      price={formatMoney(state.unitPrice)}
      priceNote={`Envase +${formatMoney(packagingFee)} c/u`}
      editMode={mode === 'edit'}
      onClose={onClose}
      footer={
        <div className="sheet-buy sheet-buy--progress">
          <div
            className="bowl-progress bowl-progress--footer"
            data-complete={state.remaining === 0 || undefined}
            role="status"
            aria-live="polite"
          >
            <div className="bowl-progress__head">
              <span className="bowl-progress__label">
                Ingredientes incluidos
              </span>
              <span className="bowl-progress__count">
                {state.includedCount}/{state.size.included}
              </span>
            </div>
            <div className="bowl-progress__track" aria-hidden="true">
              {Array.from({ length: state.size.included }, (_, index) => (
                <span
                  key={index}
                  className="bowl-progress__pip"
                  data-filled={index < state.includedCount || undefined}
                />
              ))}
            </div>
            <p className="bowl-progress__hint">{progressHint}</p>
          </div>
          <div className="sheet-buy__row">
            <div className="sheet-buy__total">
              <span className="sheet-buy__label">Total</span>
              <strong className="sheet-buy__price">{formatMoney(total)}</strong>
              <span className="sheet-buy__meta">
                {formatMoney(state.size.price)} producto
                {state.extraTotal > 0
                  ? ` + ${formatMoney(state.extraTotal)} extras`
                  : ''}
                {` + ${formatMoney(packagingFee)} envase`}
              </span>
            </div>
            <QuantityStepper
              value={quantity}
              onChange={(value) =>
                setQuantity(Math.min(99, Math.max(1, value)))
              }
              label="Cantidad de bowls"
            />
          </div>
          <button
            type="button"
            className="btn btn--primary btn--block"
            onClick={() => onSave({ sizeId, selections, quantity, note })}
          >
            {mode === 'edit' ? 'Guardar cambios' : 'Agregar al pedido'}
            <span className="btn__price">{formatMoney(total)}</span>
          </button>
        </div>
      }
    >
      <section className="builder-section">
        <div className="builder-section__head">
          <span className="step-badge">1</span>
          <div>
            <h3>Elige tu tamaño</h3>
            <p>Cada tamaño incluye una base de {bowl.base.toLowerCase()}.</p>
          </div>
        </div>

        <div className="bowl-size-grid">
          {bowl.sizes.map((size) => {
            const selected = size.id === sizeId
            return (
              <button
                key={size.id}
                type="button"
                className="bowl-size"
                data-selected={selected || undefined}
                aria-pressed={selected}
                onClick={() => setSizeId(size.id)}
              >
                <span className="bowl-size__top">
                  <span className="bowl-size__name">{size.name}</span>
                  <span className="bowl-size__oz">{size.oz}</span>
                </span>
                <span className="bowl-size__price">{formatMoney(size.price)}</span>
                <span className="bowl-size__included">
                  {size.included} ingredientes incluidos
                </span>
                <span className="bowl-size__packaging">
                  Envase +{formatMoney(size.packagingFee)}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="builder-section">
        <div className="builder-section__head">
          <span className="step-badge">2</span>
          <div>
            <h3>Elige tus ingredientes</h3>
            <p>
              Tus primeros {state.size.included} están incluidos. Los demás se
              suman como extra de{' '}
              {formatMoney(bowl.ingredientCategories[0].extraPrice)}.
            </p>
          </div>
        </div>

        {bowl.ingredientCategories.map((category) => {
          const ingredients = bowl.ingredients.filter(
            (ingredient) => ingredient.categoryId === category.id,
          )
          const selectedCount = ingredients.filter((ingredient) =>
            selections.includes(ingredient.id),
          ).length

          return (
            <div
              key={category.id}
              className="ing-group"
              id={`bowl-group-${category.id}`}
            >
              <div className="ing-group__head">
                <h3 id={`ing-heading-${category.id}`}>{category.name}</h3>
                <span className="ing-group__count">
                  {selectedCount}/{ingredients.length}
                </span>
                <span className="ing-group__extra">
                  Extra +{formatMoney(category.extraPrice)}
                </span>
              </div>
              <div
                className="ing-chips"
                role="group"
                aria-labelledby={`ing-heading-${category.id}`}
              >
                {ingredients.map((ingredient) => {
                  const selected = selections.includes(ingredient.id)
                  const extra = extrasIds.has(ingredient.id)
                  const included = includedIds.has(ingredient.id)
                  return (
                    <button
                      key={ingredient.id}
                      type="button"
                      className="ing-chip"
                      data-selected={selected || undefined}
                      data-extra={extra || undefined}
                      aria-pressed={selected}
                      onClick={() => toggleIngredient(ingredient.id)}
                    >
                      <span className="ing-chip__icon" aria-hidden="true">
                        {selected ? <CheckIcon size={13} /> : <PlusIcon size={12} />}
                      </span>
                      <span className="ing-chip__name">
                        <span className="ingredient-emoji" aria-hidden="true">
                          {ingredient.emoji}
                        </span>
                        {ingredient.name}
                      </span>
                      {extra ? (
                        <span className="ing-chip__tag">
                          +{formatMoney(category.extraPrice)}
                        </span>
                      ) : included ? (
                        <span className="ing-chip__tag ing-chip__tag--included">
                          Incluido
                        </span>
                      ) : null}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </section>

      <ItemNote note={note} onChange={setNote} />
    </BuilderPage>
  )
}
