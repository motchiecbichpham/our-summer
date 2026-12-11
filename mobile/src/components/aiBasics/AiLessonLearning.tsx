import { useEffect, useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import { postAiPrediction, postAiRecall } from '../../api/aiBasics'
import { useI18n } from '../../i18n/useI18n'
import { aiSkipKey, type AiLessonDetail, type ContentLang, type PredictionResult } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { AnswerText } from '../lab/AnswerText'
import { Callout } from '../lab/Callout'
import { PredictionCard } from '../lab/learning/PredictionCard'
import { RecallCard } from '../lab/learning/RecallCard'
import { skippedToday } from '../lab/learning/learningDisplay'

type RecallState = 'loading' | 'waiting' | 'checked' | 'skipped'

/**
 * "Remember it?" when a round is due, the guess, then the big idea: folded until the lesson is finished or the guess
 * is locked, so the guess isn't spoiled (docs/specs/ai-basics.md, 4). The lab's cards, on the AI lesson's routes.
 */
export function AiLessonLearning({ lesson }: { lesson: AiLessonDetail }) {
  const { t } = useI18n()
  const { recall, prediction, slug } = lesson
  const skipKey = aiSkipKey(slug)
  const [recallState, setRecallState] = useState<RecallState>(recall ? 'loading' : 'skipped')

  useEffect(() => {
    if (!recall) return
    let current = true
    void skippedToday(skipKey, recall.round, new Date()).then((skipped) => {
      if (current) setRecallState(skipped ? 'skipped' : 'waiting')
    })
    return () => {
      current = false
    }
  }, [recall, skipKey])

  const submitGuess = async (optionId: string, lang: ContentLang): Promise<PredictionResult> => {
    const result = await postAiPrediction(slug, optionId, lang)
    return { myGuess: result.myGuess, correctOptionId: result.correctOptionId, phenomenon: `${result.why}\n\n${lesson.bigIdea}` }
  }

  if (recallState === 'loading') return null
  return (
    <>
      {recall && recallState !== 'skipped' ? (
        <RecallCard
          slug={slug}
          recall={recall}
          skipKey={skipKey}
          submit={(round, answers, lang) => postAiRecall(slug, round, answers, lang)}
          onChecked={() => setRecallState('checked')}
          onSkipped={() => setRecallState('skipped')}
        />
      ) : null}
      {prediction ? (
        <PredictionCard
          slug={slug}
          prediction={prediction}
          phenomenon={lesson.bigIdea}
          folded={recallState === 'waiting'}
          title={t('ai.lesson.bigIdea')}
          submit={submitGuess}
        />
      ) : (
        <Callout tone="insight" title={t('ai.lesson.bigIdea')}>
          {lesson.status === 'finished' ? <AnswerText text={lesson.bigIdea} /> : <Text style={styles.text}>{t('ai.lesson.bigIdeaFolded')}</Text>}
        </Callout>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color.ink },
})
