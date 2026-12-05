import { useEffect, useId, useRef, useState } from 'react'
import { type RecallQuestion } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { ChoiceList } from '../../lab/learning/ChoiceList'
import { Button } from '../../ui'

type RecapQuestionProps = {
  question: RecallQuestion
  number: number
  total: number
  initial: string | null
  onContinue: (optionId: string) => void
}

/** The card over the scene at a stop: no right or wrong yet (FR-5). It takes focus when it opens. */
export function RecapQuestion({ question, number, total, initial, onContinue }: RecapQuestionProps) {
  const { t } = useI18n()
  const id = useId()
  const card = useRef<HTMLDivElement>(null)
  const [picked, setPicked] = useState<string | null>(initial)

  useEffect(() => {
    card.current?.focus()
  }, [])

  return (
    <div className="recap-question" ref={card} tabIndex={-1} role="group" aria-labelledby={`${id}-n`}>
      <p id={`${id}-n`} className="recap-question__count">
        {t('recap.questionOf', { n: number, total })}
      </p>
      <ChoiceList name={`${id}-${question.id}`} legend={question.text} options={question.options} value={picked} onChange={setPicked} />
      <div className="recap-question__actions">
        <Button variant="pop" disabled={picked === null} onClick={() => picked && onContinue(picked)}>
          {t('recap.continue')}
        </Button>
      </div>
    </div>
  )
}
