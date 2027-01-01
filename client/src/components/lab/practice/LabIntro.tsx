import { useEffect, useRef } from 'react'
import { type LabSession } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { PinHead } from '../../brand'
import { SafetyCallout } from '../detail/SafetyCallout'

export function LabIntro({ session, onStart }: { session: LabSession; onStart: () => void }) {
  const { t } = useI18n()
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => button.current?.focus(), [])
  return (
    <div className="sim-cover">
      <section className="card sim-cover__card lab-intro" aria-labelledby="lab-intro-title">
        <PinHead />
        <p className="eyebrow">{t('labIntro.title')}</p>
        <h2 id="lab-intro-title" className="title">{session.experiment.name}</h2>
        <p className="sim-cover__mission">{session.experiment.shortDescription}</p>
        <p>{t('labIntro.body')}</p>
        <SafetyCallout notes={session.safety} needsAdult={session.experiment.needsAdult} />
        <button ref={button} type="button" className="btn btn--pop" onClick={onStart}>
          {t('labIntro.go')}
        </button>
      </section>
    </div>
  )
}
