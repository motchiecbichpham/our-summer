import { useEffect, useRef } from 'react'
import { useI18n } from '../../i18n'

type RestartScreenProps = { pending: boolean; onRestart: () => void; onCancel: () => void; body?: string }

/** "Start again?". `body` replaces the case wording (the lab says "bench" where a case says "board"). */
export function RestartScreen({ pending, onRestart, onCancel, body }: RestartScreenProps) {
  const { t } = useI18n()
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => button.current?.focus(), [])
  return (
    <div className="sim-cover">
      <section className="card sim-cover__card" aria-labelledby="restart-title">
        <h2 id="restart-title" className="title">{t('restart.title')}</h2>
        <p>{body ?? t('restart.body')}</p>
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
