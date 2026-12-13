import { categories, waffle } from '../data/menu'
import { formatMoney } from '../lib/format'
import { PhotoHero } from './Hero'

interface WaffleSectionProps {
  active: boolean
  onOpenWaffle: () => void
}

export function WaffleSection({ active, onOpenWaffle }: WaffleSectionProps) {
  const category = categories.find((item) => item.id === 'waffle')

  return (
    <section
      id="panel-waffle"
      className="category-panel"
      role="tabpanel"
      aria-labelledby="tab-waffle"
      hidden={!active}
    >
      {category ? (
        <PhotoHero
          category={category}
          eyebrow="Waffle protéico"
          title={
            <>
              <span className="hero__title-light">Waffle</span>{' '}
              <strong>proteico</strong>
            </>
          }
          price={formatMoney(waffle.basePrice)}
          priceNote={`Envase +${formatMoney(waffle.packagingFee)} · Total ${formatMoney(waffle.basePrice + waffle.packagingFee)}`}
          description={waffle.description}
          note="Normal o troceado · Helado extra +$1.50"
          action={{
            label: 'Personalizar mi waffle',
            onClick: onOpenWaffle,
          }}
        />
      ) : null}
    </section>
  )
}
