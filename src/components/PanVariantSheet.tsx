import { useState } from 'react'
import { pan } from '../data/menu'
import { formatMoney } from '../lib/format'
import { getPanVariant } from '../lib/pricing'
import { BuilderPage } from './BuilderPage'
import { ItemNote } from './ItemNote'
import { QuantityStepper } from './QuantityStepper'

interface PanVariantSheetProps {
  mode: 'add' | 'edit'
  initialVariantId?: string
  initialQuantity?: number
  initialNote?: string
  onClose: () => void
  onSave: (payload: {
    variantId: string
    quantity: number
    note: string
  }) => void
}

export function PanVariantSheet({
  mode,
  initialVariantId,
  initialQuantity = 1,
  initialNote = '',
  onClose,
  onSave,
}: PanVariantSheetProps) {
  const [variantId, setVariantId] = useState(
    () => getPanVariant(initialVariantId ?? '')?.id ?? pan.variants[0].id,
  )
  const [quantity, setQuantity] = useState(initialQuantity)
  const [note, setNote] = useState(initialNote)

  const variant = getPanVariant(variantId) ?? pan.variants[0]
  const unitTotal = variant.price + pan.packagingFee
  const total = unitTotal * quantity

  return (
    <BuilderPage
      title={mode === 'edit' ? 'Edita tu pan de yuca' : pan.name}
      eyebrow="Pan de yuca"
      description={pan.description}
      meta={`${variant.units} unidades · ${pan.tag}`}
      imageKey={pan.image}
      imageAlt={pan.imageAlt}
      price={formatMoney(variant.price)}
      priceNote={`Envase +${formatMoney(pan.packagingFee)} c/u`}
      editMode={mode === 'edit'}
      onClose={onClose}
      footer={
        <div className="sheet-buy">
          <div className="sheet-buy__row">
            <div className="sheet-buy__total">
              <span className="sheet-buy__label">Total</span>
              <strong className="sheet-buy__price">{formatMoney(total)}</strong>
              <span className="sheet-buy__meta">
                {variant.units} unidades · {formatMoney(variant.price)} +{' '}
                {formatMoney(pan.packagingFee)} envase
              </span>
            </div>
            <QuantityStepper
              value={quantity}
              onChange={(value) =>
                setQuantity(Math.min(99, Math.max(1, value)))
              }
              label="Cantidad de porciones"
            />
          </div>
          <button
            type="button"
            className="btn btn--primary btn--block"
            onClick={() => onSave({ variantId, quantity, note })}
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
            <h3>Elige tus unidades</h3>
            <p>Recién horneado y sin gluten. Elige la presentación que prefieras.</p>
          </div>
        </div>

        <div
          className="pan-variant-grid"
          role="group"
          aria-label="Cantidad de pan de yuca"
        >
          {pan.variants.map((item) => {
            const selected = item.id === variantId
            return (
              <button
                key={item.id}
                type="button"
                className="pan-variant-option"
                data-selected={selected || undefined}
                aria-pressed={selected}
                onClick={() => setVariantId(item.id)}
              >
                <span className="pan-variant-option__units">
                  <strong>{item.units}</strong>
                  <span>unidades</span>
                </span>
                <span className="pan-variant-option__price">
                  {formatMoney(item.price)}
                </span>
                <span className="pan-variant-option__meta">
                  {pan.tag} · Envase +{formatMoney(pan.packagingFee)}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <p className="builder-note">
        {pan.tag} <span aria-hidden="true">·</span> Todos los precios incluyen
        IVA. El envase se cobra por unidad.
      </p>

      <ItemNote note={note} onChange={setNote} />
    </BuilderPage>
  )
}
