import { useEffect, useState } from 'react'

import { type ExperimentDetail } from '../../../shared'
import { AnswerReveal } from '../AnswerReveal'
import { PredictionCard } from './PredictionCard'
import { RecallCard } from './RecallCard'
import { skippedToday } from './learningDisplay'

type RecallState = 'loading' | 'waiting' | 'checked' | 'skipped'

/**
 * "Remember it?" when a round is due and not skipped today, then "What happens and why": the guess card, or "Show the
 * answer" when the experiment has no guess (docs/specs/lab-learning-loop.md, 4.1 and 4.4).
 */
export function LearningSections({ experiment }: { experiment: ExperimentDetail }) {
  const { recall, prediction, slug } = experiment
  const [recallState, setRecallState] = useState<RecallState>(recall ? 'loading' : 'skipped')

  useEffect(() => {
    if (!recall) return
    let current = true
    void skippedToday(slug, recall.round, new Date()).then((skipped) => {
      if (current) setRecallState(skipped ? 'skipped' : 'waiting')
    })
    return () => {
      current = false
    }
  }, [recall, slug])

  if (recallState === 'loading') return null
  if (!prediction) return <AnswerReveal phenomenon={experiment.phenomenon} startOpen={experiment.myStatus === 'finished'} />
  return (
    <>
      {recall && recallState !== 'skipped' ? (
        <RecallCard slug={slug} recall={recall} onChecked={() => setRecallState('checked')} onSkipped={() => setRecallState('skipped')} />
      ) : null}
      <PredictionCard slug={slug} prediction={prediction} phenomenon={experiment.phenomenon} folded={recallState === 'waiting'} />
    </>
  )
}
