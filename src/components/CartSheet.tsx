import { useId, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { brand } from '../data/brand'
import { bowl, pan } from '../data/menu'
import { useCart } from '../context/CartContext'
import type { CartLine, CustomerInfo } from '../types/cart'
import { formatCount, formatMoney } from '../lib/format'
import { getLineTitle } from '../lib/orderSummary'
import {
  getDeliveryFee,
  getFulfillmentLabel,
  MAX_NOTE_LENGTH,
  validateDeliveryCustomer,
} from '../lib/order'
import type { DeliveryErrors } from '../lib/order'
import { buildWhatsAppUrl, markWhatsAppHandoff } from '../lib/whatsapp'
import {
  getBowlSelectionGroups,
  getLineBaseUnitPrice,
  getLineCustomizationUnitPrice,
  getLinePackagingFee,
  getLineSubtotal,
  getLineUnitTotal,
  getOptionProductById,
  getSelectedOptionLabels,
} from '../lib/pricing'
import { EditIcon, PlusIcon, TrashIcon, WhatsAppIcon } from './Icons'
import { FlowerMark } from './FlowerMark'
import { ProductImage } from './ProductImage'
import { QuantityStepper } from './QuantityStepper'
import { Sheet } from './Sheet'

interface CartSheetProps {
  onClose: () => void
  onEditLine: (line: CartLine) => void
}

interface LineMedia {
  imageKey: string | null
  alt: string
  fallback?: 'agua'
}

function getLineMedia(line: CartLine): LineMedia {
  if (line.kind === 'bowl') {
    return { imageKey: bowl.image, alt: bowl.imageAlt }
  }
  if (line.kind === 'pan') {
    return { imageKey: pan.image, alt: pan.imageAlt }
  }
  const product = getOptionProductById(line.productId)
  return {
    imageKey: product?.image ?? null,
    alt: product?.imageAlt ?? 'Producto',
    fallback: product?.fallback,
  }
}

function getLineMeta(line: CartLine): string {
  if (line.kind === 'bowl') {
    const groups = getBowlSelectionGroups(line.sizeId, line.selections).filter(
      (group) => group.included.length > 0 || group.extras.length > 0,
    )
    const parts = groups.map((group) => {
      const names = [...group.included, ...group.extras]
        .map((ingredient) => ingredient.name)
        .join(', ')
      return `${group.category.name}: ${names}`
    })
    const extraCount = groups.reduce(
      (total, group) => total + group.extras.length,
      0,
    )
    const details = parts.length > 0 ? parts.join(' · ') : 'Sin ingredientes seleccionados'
    return `${details}${extraCount > 0 ? ` · ${formatCount(extraCount, 'extra', 'extras')}` : ''}`
  }

  if (line.kind === 'pan') {
    return pan.tag
  }

  const product = getOptionProductById(line.productId)
  if (!product) return ''
  return getSelectedOptionLabels(product, line.selections)
    .map((label) => `${label.groupLabel}: ${label.optionLabel}`)
    .join(' · ')
}

function getLineBreakdown(line: CartLine): string {
  const parts = [`Base ${formatMoney(getLineBaseUnitPrice(line) * line.quantity)}`]
  const customization = getLineCustomizationUnitPrice(line) * line.quantity
  if (customization > 0) {
    parts.push(`Extras ${formatMoney(customization)}`)
  }
  parts.push(
    getLinePackagingFee(line) > 0
      ? `Envase ${formatMoney(getLinePackagingFee(line) * line.quantity)}`
      : 'Sin envase',
  )
  return parts.join(' · ')
}

export function CartSheet({ onClose, onEditLine }: CartSheetProps) {
  const {
    lines,
    count,
    totals,
    note,
    fulfillment,
    customer,
    setQuantity,
    removeItem,
    setNote,
    setFulfillment,
    updateCustomer,
    clearCart,
  } = useCart()
  const [confirmClear, setConfirmClear] = useState(false)
  const [noteOpen, setNoteOpen] = useState(note.length > 0)
  const [errors, setErrors] = useState<DeliveryErrors>({})
  const nameRef = useRef<HTMLInputElement>(null)
  const addressRef = useRef<HTMLTextAreaElement>(null)
  const noteId = useId()
  const summaryId = useId()
  const nameId = useId()
  const addressId = useId()
  const referenceId = useId()
  const phoneId = useId()

  const isDelivery = fulfillment === 'delivery'
  const deliveryFee = getDeliveryFee(fulfillment)
  const whatsappUrl = buildWhatsAppUrl(lines, {
    note,
    fulfillment,
    customer,
    deliveryFee: brand.deliveryFee,
  })

  const handleClear = () => {
    clearCart()
    setConfirmClear(false)
    setErrors({})
    setNoteOpen(false)
  }

  const updateField = (field: keyof CustomerInfo, value: string) => {
    updateCustomer({ [field]: value })
    if (field === 'name' && errors.name) {
      setErrors((current) => ({ ...current, name: undefined }))
    }
    if (field === 'address' && errors.address) {
      setErrors((current) => ({ ...current, address: undefined }))
    }
  }

  const handleOrderClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isDelivery) {
      setErrors({})
      markWhatsAppHandoff()
      return
    }

    const nextErrors = validateDeliveryCustomer(customer)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      event.preventDefault()
      const target = nextErrors.name ? nameRef.current : addressRef.current
      target?.focus()
      target?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      return
    }

    markWhatsAppHandoff()
  }

  const clearNote = () => {
    setNote('')
    setNoteOpen(false)
  }

  return (
    <Sheet
      title="Tu pedido"
      subtitle={
        count === 0
          ? 'Aún no has agregado nada'
          : `${formatCount(count, 'producto', 'productos')} · ${formatMoney(totals.total)}`
      }
      variant="drawer"
      onClose={onClose}
      className="cart-sheet"
      footer={
        count > 0 ? (
          <div className="cart-footer">
            <div className="cart-footer__total">
              <span>Total</span>
              <strong>{formatMoney(totals.total)}</strong>
            </div>
            <a
              className="btn btn--primary btn--block"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleOrderClick}
            >
              <WhatsAppIcon size={19} />
              Hacer pedido por WhatsApp
            </a>
            {isDelivery && Object.keys(errors).length > 0 ? (
              <p className="cart-footer__error" role="alert">
                Completa el nombre y la dirección para continuar.
              </p>
            ) : null}
            <p className="cart-footer__note">
              {isDelivery
                ? `Delivery básico ${formatMoney(deliveryFee)}. Si tu zona requiere un valor mayor, lo confirmamos por WhatsApp.`
                : 'Retiro en el local · sin costo de delivery.'}{' '}
              Al volver de WhatsApp, el carrito se vaciará.
            </p>
          </div>
        ) : null
      }
    >
      {lines.length === 0 ? (
        <div className="cart-empty">
          <FlowerMark variant="purple" size={46} />
          <h3>Tu pedido está vacío</h3>
          <p>Arma tu açaí bowl o elige algo rico del menú.</p>
          <button type="button" className="btn btn--primary" onClick={onClose}>
            Ver el menú
          </button>
        </div>
      ) : (
        <>
          <ul className="cart-lines">
            {lines.map((line) => {
              const media = getLineMedia(line)
              const title = getLineTitle(line)
              const lineTotal = getLineSubtotal(line)
              return (
                <li key={line.id} className="cart-line">
                  <div className="cart-line__media">
                    <ProductImage
                      imageKey={media.imageKey}
                      alt={media.alt}
                      sizes="64px"
                      fallback={media.fallback}
                    />
                  </div>
                  <div className="cart-line__content">
                    <div className="cart-line__top">
                      <h3>{title}</h3>
                      <span className="cart-line__price">
                        {formatMoney(lineTotal)}
                      </span>
                    </div>
                    <p className="cart-line__meta">{getLineMeta(line)}</p>
                    <p className="cart-line__breakdown">
                      {getLineBreakdown(line)}
                    </p>
                    {line.note ? (
                      <p className="cart-line__note">
                        <span className="cart-line__note-label">Nota</span>
                        {line.note}
                      </p>
                    ) : null}
                    <div className="cart-line__bottom">
                      <QuantityStepper
                        value={line.quantity}
                        onChange={(value) => setQuantity(line.id, value)}
                        label={`Cantidad de ${title}`}
                        compact
                      />
                      <span className="cart-line__unit">
                        {formatMoney(getLineUnitTotal(line))} c/u
                      </span>
                      <div className="cart-line__actions">
                        <button
                          type="button"
                          className="text-button"
                          onClick={() => onEditLine(line)}
                          aria-label={`Editar ${title}`}
                        >
                          <EditIcon size={15} />
                          Editar
                        </button>
                        <button
                          type="button"
                          className="icon-button icon-button--danger"
                          onClick={() => removeItem(line.id)}
                          aria-label={`Eliminar ${title}`}
                        >
                          <TrashIcon size={17} />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>

          <section className="cart-note">
            {noteOpen ? (
              <div className="cart-note__editor">
                <div className="cart-note__head">
                  <label htmlFor={noteId}>Nota del pedido</label>
                  <button
                    type="button"
                    className="text-button"
                    onClick={clearNote}
                  >
                    Quitar nota
                  </button>
                </div>
                <textarea
                  id={noteId}
                  className="cart-note__input"
                  value={note}
                  rows={3}
                  maxLength={MAX_NOTE_LENGTH}
                  placeholder="Ej.: menos granola, frutas separadas, cuidar la presentación…"
                  onChange={(event) => setNote(event.target.value)}
                />
                <span className="cart-note__count">
                  {note.length}/{MAX_NOTE_LENGTH}
                </span>
              </div>
            ) : (
              <button
                type="button"
                className="text-button cart-note__toggle"
                onClick={() => setNoteOpen(true)}
              >
                <PlusIcon size={14} />
                Agregar una nota al pedido
              </button>
            )}
          </section>

          <fieldset className="order-mode">
            <legend className="order-mode__legend">
              ¿Cómo quieres recibir tu pedido?
            </legend>
            <div className="order-mode__options">
              <label
                className="order-mode__option"
                data-selected={!isDelivery || undefined}
              >
                <input
                  className="order-mode__input"
                  type="radio"
                  name="fulfillment"
                  value="pickup"
                  checked={!isDelivery}
                  onChange={() => setFulfillment('pickup')}
                />
                <span className="order-mode__body">
                  <span className="order-mode__title">Voy a recogerlo</span>
                  <span className="order-mode__meta">
                    Retiro en el local · Sin costo
                  </span>
                </span>
              </label>
              <label
                className="order-mode__option"
                data-selected={isDelivery || undefined}
              >
                <input
                  className="order-mode__input"
                  type="radio"
                  name="fulfillment"
                  value="delivery"
                  checked={isDelivery}
                  onChange={() => setFulfillment('delivery')}
                />
                <span className="order-mode__body">
                  <span className="order-mode__title">Solicitar delivery</span>
                  <span className="order-mode__meta">
                    Delivery básico +{formatMoney(brand.deliveryFee)}
                  </span>
                </span>
              </label>
            </div>
          </fieldset>

          {isDelivery ? (
            <section className="delivery-form" aria-labelledby={`${nameId}-heading`}>
              <h3 id={`${nameId}-heading`} className="delivery-form__title">
                Datos para la entrega
              </h3>
              <div className="field">
                <label className="field__label" htmlFor={nameId}>
                  Nombre de quien recibe <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={nameRef}
                  id={nameId}
                  className="field__input"
                  type="text"
                  autoComplete="name"
                  value={customer.name}
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? `${nameId}-error` : undefined}
                  onChange={(event) => updateField('name', event.target.value)}
                />
                {errors.name ? (
                  <span id={`${nameId}-error`} className="field__error" role="alert">
                    {errors.name}
                  </span>
                ) : null}
              </div>

              <div className="field">
                <label className="field__label" htmlFor={addressId}>
                  Dirección completa de entrega{' '}
                  <span aria-hidden="true">*</span>
                </label>
                <textarea
                  ref={addressRef}
                  id={addressId}
                  className="field__input field__input--area"
                  rows={2}
                  autoComplete="street-address"
                  value={customer.address}
                  aria-invalid={errors.address ? true : undefined}
                  aria-describedby={
                    errors.address ? `${addressId}-error` : undefined
                  }
                  onChange={(event) => updateField('address', event.target.value)}
                />
                {errors.address ? (
                  <span
                    id={`${addressId}-error`}
                    className="field__error"
                    role="alert"
                  >
                    {errors.address}
                  </span>
                ) : null}
              </div>

              <div className="field">
                <label className="field__label" htmlFor={referenceId}>
                  Referencia adicional <span className="field__optional">(opcional)</span>
                </label>
                <input
                  id={referenceId}
                  className="field__input"
                  type="text"
                  value={customer.reference}
                  placeholder="Ej.: casa esquinera, portón negro"
                  onChange={(event) =>
                    updateField('reference', event.target.value)
                  }
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor={phoneId}>
                  Teléfono de contacto <span className="field__optional">(opcional)</span>
                </label>
                <input
                  id={phoneId}
                  className="field__input"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={customer.phone}
                  placeholder="Para coordinar la entrega"
                  onChange={(event) => updateField('phone', event.target.value)}
                />
              </div>
            </section>
          ) : null}

          <section className="cart-summary" aria-labelledby={summaryId}>
            <h3 id={summaryId} className="cart-summary__title">
              Resumen del pedido
            </h3>
            <p className="cart-summary__fulfillment">
              {getFulfillmentLabel(fulfillment)}
              {isDelivery ? ` · ${formatMoney(deliveryFee)}` : ' · Sin costo'}
            </p>
            {note.trim() ? (
              <p className="cart-summary__order-note">
                <strong>Nota:</strong> {note.trim()}
              </p>
            ) : null}
            {isDelivery ? (
              <div className="cart-summary__customer">
                <span>{customer.name.trim() || 'Falta el nombre'}</span>
                <span>{customer.address.trim() || 'Falta la dirección'}</span>
                {customer.reference.trim() ? (
                  <span>Ref.: {customer.reference.trim()}</span>
                ) : null}
                {customer.phone.trim() ? (
                  <span>Tel.: {customer.phone.trim()}</span>
                ) : null}
              </div>
            ) : null}

            <div className="cart-summary__list">
              <div className="cart-summary__line">
                <span>Productos</span>
                <span>{formatMoney(totals.products)}</span>
              </div>
              <div className="cart-summary__line">
                <span>Personalizaciones</span>
                <span>{formatMoney(totals.customizations)}</span>
              </div>
              <div className="cart-summary__line">
                <span>Envases</span>
                <span>{formatMoney(totals.packaging)}</span>
              </div>
              {isDelivery ? (
                <div className="cart-summary__line">
                  <span>Delivery</span>
                  <span>{formatMoney(totals.delivery)}</span>
                </div>
              ) : null}
            </div>

            <div className="cart-summary__row cart-summary__row--total">
              <span>Total</span>
              <strong>{formatMoney(totals.total)}</strong>
            </div>
            <p className="cart-summary__note">{brand.taxNote}</p>
          </section>

          <div className="cart-clear">
            {confirmClear ? (
              <div className="cart-clear__confirm" role="group" aria-label="Confirmar vaciar pedido">
                <span>¿Vaciar tu pedido?</span>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setConfirmClear(false)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="text-button text-button--danger"
                  onClick={handleClear}
                >
                  Vaciar
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="text-button text-button--danger"
                onClick={() => setConfirmClear(true)}
              >
                Vaciar pedido
              </button>
            )}
          </div>
        </>
      )}
    </Sheet>
  )
}
