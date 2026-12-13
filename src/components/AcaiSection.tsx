import { bowl } from '../data/menu'
import { SplitHero } from './Hero'

interface AcaiSectionProps {
  active: boolean
  onOpenBowl: () => void
}

export function AcaiSection({ active, onOpenBowl }: AcaiSectionProps) {
  return (
    <section
      id="panel-acai"
      className="category-panel"
      role="tabpanel"
      aria-labelledby="tab-acai"
      hidden={!active}
    >
      <SplitHero
        category={{
          id: 'acai',
          name: 'Açaí Bowls',
          tabLabel: 'Açaí Bowls',
          heroImage: 'bowl-hero',
          heroAlt: 'Açaí bowl con frutillas, banano, granola y mantequilla de maní',
        }}
        tone="purple"
        eyebrow="Açaí Bowls"
        title={
          <>
            <span className="hero__title-light">Arma tu</span>{' '}
            <strong>açaí bowl</strong>
          </>
        }
        description={bowl.description}
        note={
          <>
            4 o 5 ingredientes incluidos
            <span aria-hidden="true"> · </span>
            {bowl.extraNote}
          </>
        }
        action={{ label: 'Armar mi bowl', onClick: onOpenBowl }}
        eager
      />
    </section>
  )
}
