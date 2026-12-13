import { MinusIcon, PlusIcon } from './Icons'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  label?: string
  compact?: boolean
}

export function QuantityStepper({
  value,
  onChange,
  label = 'Cantidad',
  compact = false,
}: QuantityStepperProps) {
  return (
    <div
      className={`qty ${compact ? 'qty--sm' : ''}`}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        className="qty__button"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="Quitar uno"
      >
        <MinusIcon size={compact ? 14 : 16} />
      </button>
      <span className="qty__value" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="qty__button"
        onClick={() => onChange(value + 1)}
        disabled={value >= 99}
        aria-label="Agregar uno"
      >
        <PlusIcon size={compact ? 14 : 16} />
      </button>
    </div>
  )
}
