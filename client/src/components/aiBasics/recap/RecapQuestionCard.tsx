import { useEffect, useId, useRef, useState } from 'react'
import { type RecallQuestion } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { ChoiceList } from '../../lab/learning/ChoiceList'
import { Button } from '../../ui'

type RecapQuestionCardProps = {
  question: RecallQuestion
  /** 1-based. */
  number: number
  total: number
  /** A pick kept from before (a language change), preselected. */
  initial: string | null
  onContinue: (optionId: string) => void
}

/**
 * A recap stop (spec 4, "At a stop"): the question over the dimmed scene. It takes focus when it opens; Continue is
 * off until an option is picked, and no right or wrong is shown (FR-5).
 */
export function RecapQuestionCard({ question, number, total, initial, onContinue }: RecapQuestionCardProps) {
  const { t } = useI18n()
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
  const [picked, setPicked] = useState<string | null>(initial)

  useEffect(() => {
    ref.current?.focus()
  }, [question.id])

  return (
    <div ref={ref} className="recap__question card" role="group" aria-labelledby={`${id}-n`} tabIndex={-1}>
      <p id={`${id}-n`} className="recap__question-n">
        {t('recap.question', { n: number, total })}
      </p>
      <ChoiceList name={`${id}-${question.id}`} legend={question.text} options={question.options} value={picked} onChange={setPicked} />
      <div className="recap__question-actions">
        <Button variant="pop" disabled={!picked} onClick={() => picked && onContinue(picked)}>
          {t('recap.continue')}
        </Button>
      </div>
    </div>
  )
}
