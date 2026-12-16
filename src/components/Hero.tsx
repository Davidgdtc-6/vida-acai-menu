import type { ReactNode } from 'react'
import { assetUrl } from '../lib/assets'
import type { Category } from '../types/menu'
import { FlowerMark } from './FlowerMark'
import { ArrowRightIcon } from './Icons'
import { ProductImage } from './ProductImage'

interface HeroAction {
  label: string
  onClick: () => void
}

interface SplitHeroProps {
  category: Category
  tone: 'purple' | 'blue' | 'cream'
  eyebrow: string
  title: ReactNode
  description?: string
  note?: ReactNode
  action?: HeroAction
  reverse?: boolean
  eager?: boolean
}

export function SplitHero({
  category,
  tone,
  eyebrow,
  title,
  description,
  note,
  action,
  reverse = false,
  eager = false,
}: SplitHeroProps) {
  const flower = tone === 'purple' ? 'flower-blue' : 'flower-purple'

  return (
    <section
      className={`hero-split hero-split--${tone} ${reverse ? 'hero-split--reverse' : ''}`}
    >
      <div className="hero-split__media">
        <ProductImage
          imageKey={category.heroImage}
          alt={category.heroAlt}
          widths={[960, 1440]}
          sizes="(max-width: 860px) 100vw, 600px"
          eager={eager}
        />
      </div>
      <div className="hero-split__panel">
        <img
          className="hero__watermark"
          src={assetUrl(`images/${flower}.png`)}
          alt=""
          aria-hidden="true"
        />
        <p className="hero__eyebrow">
          <FlowerMark variant={tone === 'purple' ? 'blue' : 'purple'} size={13} />
          {eyebrow}
        </p>
        <h1 className="hero__title">{title}</h1>
        {description ? <p className="hero__description">{description}</p> : null}
        {note ? <div className="hero__note">{note}</div> : null}
        {action ? (
          <button
            type="button"
            className={`btn ${tone === 'purple' ? 'btn--light' : 'btn--dark'} hero__action`}
            onClick={action.onClick}
          >
            {action.label}
            <ArrowRightIcon size={18} />
          </button>
        ) : null}
      </div>
    </section>
  )
}

interface PhotoHeroProps {
  category: Category
  eyebrow: string
  title: ReactNode
  description?: string
  note?: ReactNode
  price?: string
  priceNote?: string
  action?: HeroAction
  eager?: boolean
}

export function PhotoHero({
  category,
  eyebrow,
  title,
  description,
  note,
  price,
  priceNote,
  action,
  eager = false,
}: PhotoHeroProps) {
  return (
    <section className="hero-photo">
      <div className="hero-photo__media">
        <ProductImage
          imageKey={category.heroImage}
          alt={category.heroAlt}
          widths={[960, 1440]}
          sizes="(max-width: 1200px) 100vw, 1120px"
          eager={eager}
        />
        <div className="hero-photo__overlay" aria-hidden="true" />
      </div>
      <img
        className="hero__watermark hero__watermark--photo"
        src={assetUrl('images/flower-white.png')}
        alt=""
        aria-hidden="true"
      />
      <div className="hero-photo__content">
        <p className="hero__eyebrow hero__eyebrow--light">
          <FlowerMark variant="blue" size={13} />
          {eyebrow}
        </p>
        <div className="hero-photo__heading">
          <h1 className="hero__title">{title}</h1>
          {price ? (
            <span className="hero-photo__price">
              <span className="hero__price">{price}</span>
              {priceNote ? (
                <span className="hero__price-note">{priceNote}</span>
              ) : null}
            </span>
          ) : null}
        </div>
        {description ? <p className="hero__description">{description}</p> : null}
        {note ? <div className="hero__note">{note}</div> : null}
        {action ? (
          <button type="button" className="btn btn--light hero__action" onClick={action.onClick}>
            {action.label}
            <ArrowRightIcon size={18} />
          </button>
        ) : null}
      </div>
    </section>
  )
}
