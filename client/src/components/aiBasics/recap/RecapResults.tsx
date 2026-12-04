import { useState } from 'react'
import { type RecallQuestion } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { StarsCelebration } from '../../stars/StarsCelebration'
import { Callout } from '../../ui'
import { outcomeLines, outcomeMarks, type RecapOutcome } from './recapPlayer'

type RecapResultsProps = { questions: readonly RecallQuestion[]; outcome: RecapOutcome }

/** The end of the recap (spec 4, "Results"): ✓ or ✕ and the why for each answer, then the stars or the replay note. */
export function RecapResults({ questions, outcome }: RecapResultsProps) {
  const { t } = useI18n()
  const [now] = useState(() => new Date())
  const marks = outcomeMarks(outcome)
  const stars = outcome.kind === 'round' ? outcome.result.stars : null

  return (
    <div className="recap__results" aria-live="polite">
      <h3 className="recap__results-title">{t('recap.resultsTitle')}</h3>
      {questions.map((q, i) => {
        const mark = marks.find((m) => m.questionId === q.id)
        if (!mark) return null
        const right = q.options.find((o) => o.id === mark.correctOptionId)?.text ?? ''
        return (
          <Callout
            key={q.id}
            tone={mark.correct ? 'tip' : 'warn'}
            icon={mark.correct ? '✓' : '✕'}
            title={`${i + 1}. ${mark.correct ? t('learn.recallRight') : t('learn.recallWrong', { answer: right })}`}
          >
            <p className="recap__results-q">{q.text}</p>
            <p>{mark.why}</p>
          </Callout>
        )
      })}
      {outcomeLines(outcome, now).map((line) => (
        <p key={line.key} className="recap__outcome">
          {t(line.key, line.params)}
        </p>
      ))}
      {stars && stars.awards.length > 0 && <StarsCelebration stars={stars} />}
    </div>
  )
}
