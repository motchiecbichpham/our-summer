import { useEffect, useRef } from 'react'
import { useI18n } from '../../../i18n'

/** Slides over the steps column (a dialog on small screens): the experiment's phenomenon, then Next. */
export function WhatHappenedCard({ phenomenon, onNext }: { phenomenon: string; onNext: () => void }) {
  const { t } = useI18n()
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => button.current?.focus(), [])
  return (
    <section className="card what-happened" role="dialog" aria-modal="false" aria-labelledby="what-happened-title">
      <h2 id="what-happened-title" className="title">{t('labWhat.title')}</h2>
      <p>{phenomenon}</p>
      <button ref={button} type="button" className="btn btn--pop" onClick={onNext}>
        {t('labWhat.next')}
      </button>
    </section>
  )
}
