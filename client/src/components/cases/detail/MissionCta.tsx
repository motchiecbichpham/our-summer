import { forwardRef } from 'react'
import { type CaseStudyDetail } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { learnerLine } from '../../../lib/caseStudyDetail'
import { Button } from '../../ui'

type MissionCtaProps = {
  caseStudy: CaseStudyDetail
  /** The button text: Start, Continue or Practice again */
  label: string
  onStart: () => void
}

/** The side bar card: the mission, quick facts, honest social proof and the start button. */
export const MissionCta = forwardRef<HTMLDivElement, MissionCtaProps>(function MissionCta({ caseStudy, label, onStart }, ref) {
  const { t, lang } = useI18n()
  const count = caseStudy.devices.length
  const devicesKey = new Intl.PluralRules(lang).select(count) === 'one' ? 'cta.devices_one' : 'cta.devices_other'
  const proof = learnerLine(caseStudy.learnerCount)

  return (
    <div className="mission-cta" ref={ref}>
      <p className="eyebrow mission-cta__eyebrow">{t('cta.eyebrow')}</p>
      <p className="mission-cta__mission">{caseStudy.mission}</p>
      <ul className="mission-cta__facts">
        <li>
          <span aria-hidden="true">⏱</span> {t('cta.minutes', { n: caseStudy.estimatedMinutes })}
        </li>
        <li>
          <span aria-hidden="true">◆</span> {t(devicesKey, { n: count })}
        </li>
        <li>
          <span aria-hidden="true">✦</span> {t('cta.noCode')}
        </li>
      </ul>
      <p className="mission-cta__proof">
        {t(proof.key, proof.n === undefined ? undefined : { n: new Intl.NumberFormat(lang).format(proof.n) })}
      </p>
      <Button variant="pop" className="mission-cta__start" onClick={onStart}>
        {label}
      </Button>
      <p className="mission-cta__reassure">{t('cta.reassure')}</p>
    </div>
  )
})

/** Slim bar pinned to the bottom on small screens once the side bar card has scrolled away. */
export function StickyCtaBar({
  visible,
  name,
  label,
  onStart,
}: {
  visible: boolean
  name: string
  label: string
  onStart: () => void
}) {
  return (
    <div className={`sticky-cta ${visible ? 'is-visible' : ''}`.trim()} aria-hidden={!visible}>
      <span className="sticky-cta__name">{name}</span>
      <Button variant="pop" onClick={onStart} tabIndex={visible ? 0 : -1}>
        {label}
      </Button>
    </div>
  )
}
