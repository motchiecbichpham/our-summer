import { useEffect, useRef } from 'react'
import { type LearningOption, type WhatIfResult } from '../../../api/types'
import { useI18n } from '../../../i18n'

type WhatIfResultCardProps = {
  whatIf: { label: string; options: LearningOption[] }
  guessOptionId: string
  /** null while saving, or when the save failed (`failed`). */
  result: WhatIfResult | null
  failed: boolean
  onBack: () => void
}

/** Slides over the steps column when a What if is done: the guess, what happened and why. */
export function WhatIfResultCard({ whatIf, guessOptionId, result, failed, onBack }: WhatIfResultCardProps) {
  const { t } = useI18n()
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => button.current?.focus(), [])
  const text = (id: string | undefined) => whatIf.options.find((o) => o.id === id)?.text ?? ''
  return (
    <section className="card what-happened what-if-result" role="dialog" aria-modal="false" aria-labelledby="what-if-result-title">
      <h2 id="what-if-result-title" className="title">
        {whatIf.label}
      </h2>
      <div aria-live="polite">
        <p className={result ? (result.correct ? 'what-if-result__guess is-right' : 'what-if-result__guess is-wrong') : 'what-if-result__guess'}>
          {t('learn.youGuessed', { option: text(guessOptionId) })} {result && (result.correct ? '✓' : '✗')}
        </p>
        {result && (
          <>
            <p className="what-if-result__happened">{t('learn.happened', { option: text(result.correctOptionId) })}</p>
            <p>{result.why}</p>
          </>
        )}
        {failed && (
          <p className="what-if-result__error" role="alert">
            {t('learn.whatIfSaveError')}
          </p>
        )}
      </div>
      <button ref={button} type="button" className="btn btn--pop" onClick={onBack}>
        {t('learn.backToResults')}
      </button>
    </section>
  )
}
