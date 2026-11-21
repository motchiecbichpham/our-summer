import { useEffect, useRef } from 'react'
import { useI18n } from '../../i18n'

/** Covers the board the first time a mission opens. The timer starts with **Let's go →**. */
export function IntroCard({ mission, onStart }: { mission: string; onStart: () => void }) {
  const { t } = useI18n()
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => button.current?.focus(), [])
  return (
    <div className="sim-cover">
      <section className="card sim-cover__card" aria-labelledby="intro-title">
        <h2 id="intro-title" className="eyebrow">{t('intro.title')}</h2>
        <p className="sim-cover__mission">{mission}</p>
        <p>{t('intro.body')}</p>
        <button ref={button} type="button" className="btn btn--pop" onClick={onStart}>
          {t('intro.go')}
        </button>
      </section>
    </div>
  )
}
