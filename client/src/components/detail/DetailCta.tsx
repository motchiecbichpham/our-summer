import { forwardRef } from 'react'
import { Button, FactTiles, type ButtonVariant, type Fact } from '../ui'

type DetailCtaProps = {
  eyebrow: string
  lead: string
  facts: Fact[]
  proof: string
  label: string
  variant?: ButtonVariant
  reassure: string
  onStart: () => void
}

export const DetailCta = forwardRef<HTMLDivElement, DetailCtaProps>(function DetailCta(
  { eyebrow, lead, facts, proof, label, variant = 'pop', reassure, onStart },
  ref,
) {
  return (
    <div className="mission-cta" ref={ref}>
      <p className="eyebrow mission-cta__eyebrow">{eyebrow}</p>
      <p className="mission-cta__mission">{lead}</p>
      <FactTiles facts={facts} />
      <p className="mission-cta__proof">{proof}</p>
      <Button variant={variant} className="btn--big mission-cta__start" onClick={onStart}>
        {label}
      </Button>
      <p className="mission-cta__reassure">{reassure}</p>
    </div>
  )
})

export function StickyCtaBar({
  visible,
  name,
  label,
  variant = 'pop',
  onStart,
}: {
  visible: boolean
  name: string
  label: string
  variant?: ButtonVariant
  onStart: () => void
}) {
  return (
    <div className={`sticky-cta ${visible ? 'is-visible' : ''}`.trim()} aria-hidden={!visible}>
      <span className="sticky-cta__name">{name}</span>
      <Button variant={variant} onClick={onStart} tabIndex={visible ? 0 : -1}>
        {label}
      </Button>
    </div>
  )
}
