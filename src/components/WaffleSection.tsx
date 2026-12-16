import { categories, waffle } from '../data/menu'
import { SplitHero } from './Hero'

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
        <SplitHero
          category={category}
          tone="cream"
          eyebrow="Waffle proteico"
          title={
            <>
              <span className="hero__title-light">Waffle</span>{' '}
              <strong>proteico</strong>
            </>
          }
          description={waffle.description}
          note={
            <>
              {waffle.tag}
              <span aria-hidden="true"> · </span>
              Normal o troceado · Helado extra +$1.50
            </>
          }
          action={{ label: 'Personalizar mi waffle', onClick: onOpenWaffle }}
        />
      ) : null}
    </section>
  )
}
