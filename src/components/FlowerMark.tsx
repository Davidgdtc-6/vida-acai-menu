import { assetUrl } from '../lib/assets'

interface FlowerMarkProps {
  variant?: 'purple' | 'blue' | 'white'
  size?: number
  className?: string
}

export function FlowerMark({
  variant = 'purple',
  size = 16,
  className = '',
}: FlowerMarkProps) {
  return (
    <img
      className={`flower-mark ${className}`}
      src={assetUrl(`images/flower-${variant}.png`)}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
    />
  )
}
