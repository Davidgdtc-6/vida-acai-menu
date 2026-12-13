import { categories, drinks } from '../data/menu'
import type { OptionProduct } from '../types/menu'
import { formatMoney } from '../lib/format'
import { PhotoHero } from './Hero'
import { ArrowRightIcon } from './Icons'
import { ProductImage } from './ProductImage'

interface DrinksSectionProps {
  active: boolean
  onOpenDrink: (product: OptionProduct) => void
}

export function DrinksSection({ active, onOpenDrink }: DrinksSectionProps) {
  const category = categories.find((item) => item.id === 'bebidas')

  return (
    <section
      id="panel-bebidas"
      className="category-panel"
      role="tabpanel"
      aria-labelledby="tab-bebidas"
      hidden={!active}
    >
      {category ? (
        <PhotoHero
          category={category}
          eyebrow="Bebidas & Matchas"
          title={
            <>
              <span className="hero__title-light">Bebidas</span>{' '}
              <strong>& Matchas</strong>
            </>
          }
          description="Matchas, smoothie de açaí, yogurt y agua. Elige tu favorito y personalízalo."
        />
      ) : null}

      <div className="section-block">
        <div className="section-heading">
          <h2>Bebidas & Matchas</h2>
          <p>Matchas, smoothie, yogurt y agua</p>
        </div>

        <div className="drink-grid">
          {drinks.map((drink) => {
            const hasOptions = drink.optionGroups.length > 0
            return (
              <button
                key={drink.id}
                type="button"
                className="drink-card"
                onClick={() => onOpenDrink(drink)}
              >
                <span className="drink-card__media">
                  <ProductImage
                    imageKey={drink.image}
                    alt={drink.imageAlt}
                    sizes="(max-width: 700px) 46vw, 300px"
                    fallback={drink.fallback}
                  />
                  <span className="drink-card__price">{formatMoney(drink.basePrice)}</span>
                </span>
                <span className="drink-card__body">
                  <span className="drink-card__name">{drink.name}</span>
                  {drink.optionsHint ? (
                    <span className="drink-card__hint">{drink.optionsHint}</span>
                  ) : (
                    <span className="drink-card__hint">
                      {hasOptions ? 'Personaliza tu pedido' : 'Agregar al pedido'}
                    </span>
                  )}
                  <span className="drink-card__packaging">
                    {drink.packagingFee > 0
                      ? `Envase +${formatMoney(drink.packagingFee)} · Total ${formatMoney(drink.basePrice + drink.packagingFee)}`
                      : 'Sin costo de envase'}
                  </span>
                  <span className="drink-card__cta">
                    Elegir
                    <ArrowRightIcon size={15} />
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        <p className="section-note">
          Leche de almendras <span aria-hidden="true">·</span> +$1.00 en los matchas
        </p>
      </div>
    </section>
  )
}
