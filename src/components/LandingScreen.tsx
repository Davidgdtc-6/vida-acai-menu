import { categories } from '../data/menu'
import { assetUrl } from '../lib/assets'
import type { CategoryId } from '../types/menu'
import { FlowerMark } from './FlowerMark'
import { ArrowRightIcon } from './Icons'
import { ProductImage } from './ProductImage'

interface LandingScreenProps {
  onSelect: (id: CategoryId) => void
}

const categoryTaglines: Record<CategoryId, string> = {
  acai: 'Arma tu bowl con tus ingredientes favoritos.',
  pan: 'Recién horneado, ligero y sin gluten.',
  waffle: 'Proteico, normal o troceado, con helado opcional.',
  bebidas: 'Matchas, smoothie, yogurt y agua.',
}

export function LandingScreen({ onSelect }: LandingScreenProps) {
  return (
    <section className="landing" aria-labelledby="landing-title">
      <img
        className="landing__flower"
        src={assetUrl('images/flower-white.png')}
        alt=""
        aria-hidden="true"
      />

      <div className="landing__intro">
        <p className="landing__eyebrow">
          <FlowerMark variant="blue" size={14} />
          Vida Açaí Bar
        </p>
        <h1 id="landing-title" className="landing__title">
          <span>¿Qué se te antoja</span> <strong>hoy?</strong>
        </h1>
        <p className="landing__subtitle">
          Elige una categoría para ver las opciones y armar tu pedido.
        </p>
      </div>

      <div className="landing__grid">
        {categories.map((category, index) => (
          <button
            key={category.id}
            type="button"
            className="landing-card"
            onClick={() => onSelect(category.id)}
          >
            <span className="landing-card__media">
              <ProductImage
                imageKey={category.heroImage}
                alt=""
                sizes="(max-width: 700px) 44vw, 320px"
                widths={[960, 1440]}
                eager={index < 2}
              />
            </span>
            <span className="landing-card__body">
              <span className="landing-card__name">{category.name}</span>
              <span className="landing-card__tagline">
                {categoryTaglines[category.id]}
              </span>
              <span className="landing-card__cta">
                Ver opciones
                <ArrowRightIcon size={14} />
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
