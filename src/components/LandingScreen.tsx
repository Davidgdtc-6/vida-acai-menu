import { categories } from '../data/menu'
import { assetUrl } from '../lib/assets'
import type { CategoryId } from '../types/menu'
import { ArrowRightIcon } from './Icons'
import { ProductImage } from './ProductImage'

interface LandingScreenProps {
  onSelect: (id: CategoryId) => void
}

const landingCopy: Record<CategoryId, { name: string; image: string }> = {
  acai: { name: 'Açaí Bowl', image: 'landing-acai' },
  pan: { name: 'Pan de yuca', image: 'landing-pan' },
  waffle: { name: 'Waffle proteico', image: 'landing-waffle' },
  bebidas: { name: 'Bebidas & Matchas', image: 'landing-bebidas' },
}

export function LandingScreen({ onSelect }: LandingScreenProps) {
  return (
    <section className="landing" aria-labelledby="landing-title">
      <div className="landing__hero">
        <img
          className="landing__flower"
          src={assetUrl('images/flower-purple.png')}
          alt=""
          aria-hidden="true"
        />

        <div className="landing__intro">
          <h1 id="landing-title" className="landing__title">
            <span>¿Qué se te antoja</span> <strong>hoy?</strong>
          </h1>
        </div>
      </div>

      <div className="landing__catalog">
        <div className="landing__grid">
          {categories.map((category, index) => {
            const copy = landingCopy[category.id]

            return (
              <button
                key={category.id}
                type="button"
                className="landing-card"
                onClick={() => onSelect(category.id)}
              >
                <span className="landing-card__media">
                  <ProductImage
                    imageKey={copy.image}
                    alt=""
                    sizes="(max-width: 999px) 45vw, 280px"
                    widths={[480, 960]}
                    eager={index < 2}
                  />
                </span>
                <span className="landing-card__body">
                  <span className="landing-card__name">{copy.name}</span>
                  <span className="landing-card__cta">
                    Ingresar
                    <ArrowRightIcon size={14} />
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
