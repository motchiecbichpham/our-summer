import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { postPrediction } from '../../../api/learning'
import { useI18n } from '../../../i18n/useI18n'
import { type ContentLang, type PredictionResult, type PredictionView } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { Button } from '../../ui'
import { AnswerText } from '../AnswerText'
import { Callout } from '../Callout'
import { ChoiceList } from './ChoiceList'

type PredictionCardProps = {
  slug: string
  prediction: PredictionView
  phenomenon: string
  /** A "Remember it?" round is waiting above: the answer stays folded until it is checked or skipped. */
  folded: boolean
  /** The card's title (default: the lab's "What happens and why"). */
  title?: string
  /** Saves the guess (default: the lab's). An AI lesson's reply is mapped onto the same result. */
  submit?: (optionId: string, lang: ContentLang) => Promise<PredictionResult>
}

/**
 * "What happens and why" (docs/specs/lab-learning-loop.md, 4.1): the student locks in a guess, then sees their pick,
 * the right answer and the phenomenon. Finished without a guess: the answer is open.
 */
export function PredictionCard({ slug, prediction, phenomenon: initialPhenomenon, folded, title, submit }: PredictionCardProps) {
  const { t, lang } = useI18n()
  const heading = title ?? t('experiment.why')
  const [view, setView] = useState(prediction)
  const [phenomenon, setPhenomenon] = useState(initialPhenomenon)
  const [pick, setPick] = useState<string | null>(prediction.myGuess?.optionId ?? null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)
  const answered = view.correctOptionId !== null

  const lock = async () => {
    if (!pick || saving) return
    setSaving(true)
    setError(false)
    try {
      const result = await (submit ?? ((id, l) => postPrediction(slug, id, l)))(pick, lang)
      setView({ ...view, myGuess: result.myGuess, correctOptionId: result.correctOptionId })
      setPhenomenon(result.phenomenon)
    } catch {
      setError(true)
    } finally {
      setSaving(false)
    }
  }

  if (folded) {
    return (
      <Callout tone="insight" title={heading}>
        <Text style={styles.text}>{t('learn.answerFolded')}</Text>
      </Callout>
    )
  }

  return (
    <Callout tone="insight" title={heading}>
      <ChoiceList
        legend={answered ? view.question : `${t('experiment.guessFirst')} ${view.question}`}
        options={view.options}
        value={answered ? (view.myGuess?.optionId ?? null) : pick}
        onChange={setPick}
        disabled={answered || saving}
        guessId={view.myGuess?.optionId ?? null}
        showGuessTag={answered}
        correctId={view.correctOptionId}
      />
      {answered ? null : (
        <View style={styles.actions}>
          <Button label={saving ? t('learn.saving') : t('learn.lockGuess')} onPress={() => void lock()} disabled={!pick || saving} accessibilityLabel={t('learn.lockGuess')} />
          {error ? (
            <Text role="alert" style={styles.error}>
              {t('learn.saveError')}
            </Text>
          ) : null}
        </View>
      )}
      <View accessibilityLiveRegion="polite" style={styles.result}>
        {answered && view.myGuess ? <Text style={styles.verdict}>{t(view.myGuess.correct ? 'learn.guessedRight' : 'learn.guessedWrong')}</Text> : null}
        {answered ? <AnswerText text={phenomenon} /> : null}
      </View>
    </Callout>
  )
}

const styles = StyleSheet.create({
  actions: { gap: tokens.space[2] },
  result: { gap: tokens.space[2] },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color.ink },
  verdict: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  error: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.danger },
})
