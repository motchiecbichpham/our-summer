import { useEffect, useRef } from 'react'
import { useI18n } from '../../../i18n'

type WhatHappenedCardProps = {
  phenomenon: string
  /** The student's guess before the last step, to compare with what happened (docs/specs/lab-learning-loop.md, FR-5). */
  guess?: { text: string; correct: boolean } | null
  onNext: () => void
}

/** Slides over the steps column (a dialog on small screens): the guess, the experiment's phenomenon, then Next. */
export function WhatHappenedCard({ phenomenon, guess = null, onNext }: WhatHappenedCardProps) {
  const { t } = useI18n()
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => button.current?.focus(), [])
  return (
    <section className="card what-happened" role="dialog" aria-modal="false" aria-labelledby="what-happened-title">
      <h2 id="what-happened-title" className="title">{t('labWhat.title')}</h2>
      {guess && (
        <p className={`what-happened__guess ${guess.correct ? 'is-right' : ''}`.trim()}>
          {t(guess.correct ? 'learn.whatGuessedRight' : 'learn.whatGuessedWrong', { option: guess.text })}
        </p>
      )}
      <p>{phenomenon}</p>
      <button ref={button} type="button" className="btn btn--pop" onClick={onNext}>
        {t('labWhat.next')}
      </button>
    </section>
  )
}
