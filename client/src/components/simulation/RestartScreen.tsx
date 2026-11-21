import { useEffect, useRef } from 'react'
import { useI18n } from '../../i18n'

/** **Practice again**: confirms before the board and the timer go back to the start. */
export function RestartScreen({ pending, onRestart, onCancel }: { pending: boolean; onRestart: () => void; onCancel: () => void }) {
  const { t } = useI18n()
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => button.current?.focus(), [])
  return (
    <div className="sim-cover">
      <section className="card sim-cover__card" aria-labelledby="restart-title">
        <h2 id="restart-title" className="title">{t('restart.title')}</h2>
        <p>{t('restart.body')}</p>
        <div className="sim-cover__actions">
          <button ref={button} type="button" className="btn btn--pop" onClick={onRestart} disabled={pending}>
            {t('restart.yes')}
          </button>
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            {t('restart.no')}
          </button>
        </div>
      </section>
    </div>
  )
}
