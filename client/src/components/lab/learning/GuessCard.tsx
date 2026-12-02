import { useEffect, useId, useRef, useState } from 'react'
import { type LearningGuess, type LearningOption } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { ChoiceList } from './ChoiceList'

type GuessCardProps = {
  /** The lab's or an AI lesson's guess: the question, and a guess made before, if any. */
  prediction: { question: string; options: LearningOption[]; myGuess: LearningGuess | null }
  busy: boolean
  onGuess: (optionId: string) => void
}

/**
 * Covers the bench before the last step (docs/specs/lab-learning-loop.md, 4.2): the student commits to a guess. A
 * guess from the detail page is already picked: "Keep it".
 */
export function GuessCard({ prediction, busy, onGuess }: GuessCardProps) {
  const { t } = useI18n()
  const name = useId()
  const before = prediction.myGuess?.optionId ?? null
  const [pick, setPick] = useState<string | null>(before)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    button.current?.focus()
  }, [])

  return (
    <div className="sim-cover lab-guess" role="dialog" aria-modal="true" aria-labelledby={`${name}-title`}>
      <div className="sim-cover__card card">
        <h2 id={`${name}-title`} className="title">
          {t('learn.beforeTitle')}
        </h2>
        <ChoiceList
          name={name}
          legend={prediction.question}
          options={prediction.options}
          value={pick}
          onChange={setPick}
          disabled={busy}
          note={before ? { id: before, text: t('learn.fromBefore') } : null}
        />
        <div className="sim-cover__actions">
          <button ref={button} type="button" className="btn btn--pop" disabled={!pick || busy} onClick={() => pick && onGuess(pick)}>
            {pick !== null && pick === before ? t('learn.keep') : t('learn.thatsMyGuess')}
          </button>
        </div>
      </div>
    </div>
  )
}
