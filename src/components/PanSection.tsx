import { categories, pan } from '../data/menu'
import { SplitHero } from './Hero'

interface PanSectionProps {
  active: boolean
  onOpenPan: () => void
}

export function PanSection({ active, onOpenPan }: PanSectionProps) {
  const category = categories.find((item) => item.id === 'pan')

  return (
    <section
      id="panel-pan"
      className="category-panel"
      role="tabpanel"
      aria-labelledby="tab-pan"
      hidden={!active}
    >
      {category ? (
        <SplitHero
          category={category}
          tone="blue"
          eyebrow="Pan de yuca"
          title={
            <>
              <span className="hero__title-light">Ligeros,</span>{' '}
              <strong>sin gluten</strong>
            </>
          }
          description={pan.description}
          note={
            <>
              {pan.tag}
              <span aria-hidden="true"> · </span>
              Hecho al momento
            </>
          }
          action={{ label: 'Elegir mi pan', onClick: onOpenPan }}
          reverse
        />
      ) : null}
    </section>
  )
}
