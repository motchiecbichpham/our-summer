import { useState } from 'react'
import { type RecallQuestion, type RecallResult } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { recallOutcome } from '../../lab/learning/recallOutcome'
import { starsEarned } from '../../lab/learning/learningDisplay'
import { StarsCelebration } from '../../stars/StarsCelebration'
import { Callout } from '../../ui'

type RecapResultsProps = {
  questions: RecallQuestion[]
  answers: Record<string, string>
  result: RecallResult
  /** A replay: ✓ or ✕ and the why only, no stars (FR-6). */
  replay: boolean
}

/** The end of the recap: the same marks as text recall, then the stars or the next round. */
export function RecapResults({ questions, answers, result, replay }: RecapResultsProps) {
  const { t } = useI18n()
  const [now] = useState(() => new Date())
  return (
    <div className="recap-results" aria-live="polite">
      <h3 className="recap-results__title">{t('recap.resultsTitle')}</h3>
      {questions.map((q, i) => {
        const mark = result.results.find((r) => r.questionId === q.id)
        if (!mark) return null
        const right = q.options.find((o) => o.id === mark.correctOptionId)
        const mine = q.options.find((o) => o.id === answers[q.id])
        return (
          <Callout
            key={q.id}
            tone={mark.correct ? 'tip' : 'warn'}
            icon={mark.correct ? '✓' : '✕'}
            title={`${i + 1}. ${q.text}`}
          >
            <p className="recap-results__mine">{mine?.text}</p>
            <p className={`recall__mark ${mark.correct ? 'is-right' : 'is-wrong'}`}>
              <strong>{mark.correct ? t('learn.recallRight') : t('learn.recallWrong', { answer: right?.text ?? '' })}</strong>{' '}
              {mark.why}
            </p>
          </Callout>
        )
      })}
      <p className="recall__outcome">{replay ? t('recap.replayNote') : recallOutcome(t, result, now)}</p>
      {!replay && result.stars && starsEarned(result) > 0 && <StarsCelebration stars={result.stars} />}
    </div>
  )
}
