import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { postRecall } from '../../../api/learning'
import { useI18n } from '../../../i18n/useI18n'
import { allRight, daysUntil, starsEarned, type ContentLang, type RecallAnswer, type RecallResult, type RecallView } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { Button, Card, Pill } from '../../ui'
import { ChoiceList } from './ChoiceList'
import { skipToday } from './learningDisplay'

type RecallCardProps = {
  slug: string
  recall: RecallView
  /** Checked: the result stays here, and the answer below may open. */
  onChecked: () => void
  /** Skipped for today: the card goes, and the answer below opens. */
  onSkipped: () => void
  /** Where "Skip for now" is kept (default: the slug; an AI lesson's is `ai:<slug>`). */
  skipKey?: string
  /** Checks the answers (default: the lab's). */
  submit?: (round: RecallView['round'], answers: RecallAnswer[], lang: ContentLang) => Promise<RecallResult>
}

/** "Remember it?" (docs/specs/lab-learning-loop.md, 4.4): 2 questions, Check or Skip for now. */
export function RecallCard({ slug, recall, onChecked, onSkipped, skipKey = slug, submit }: RecallCardProps) {
  const { t, lang } = useI18n()
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState(false)
  const [result, setResult] = useState<RecallResult | null>(null)
  const complete = recall.questions.every((q) => answers[q.id])

  const check = async () => {
    if (checking) return
    setChecking(true)
    setError(false)
    try {
      const answered = recall.questions.map((q) => ({ questionId: q.id, optionId: answers[q.id] ?? '' }))
      const send = submit ?? ((round, list, l) => postRecall(slug, round, list, l))
      setResult(await send(recall.round, answered, lang))
      onChecked()
    } catch {
      setError(true)
    } finally {
      setChecking(false)
    }
  }

  const skip = () => {
    void skipToday(skipKey, recall.round, new Date())
    onSkipped()
  }

  const outcome = (r: RecallResult) => {
    const stars = starsEarned(r)
    if (r.nextDueAt === null) return stars > 0 ? t('learn.allRightLast', { stars }) : t('learn.lastCheck')
    const n = daysUntil(r.nextDueAt, new Date())
    return allRight(r) && stars > 0 ? t('learn.allRightNext', { stars, n }) : t('learn.notAllNext', { n })
  }

  return (
    <Card>
      <View style={styles.head}>
        <Text role="heading" style={styles.title}>
          {t('learn.recallTitle')}
        </Text>
        <Pill label={t('learn.recallRound', { n: recall.round })} tone="green" />
      </View>
      <Text style={styles.text}>{t('learn.recallIntro')}</Text>
      {recall.questions.map((q, i) => {
        const mark = result?.results.find((r) => r.questionId === q.id)
        const right = q.options.find((o) => o.id === mark?.correctOptionId)
        return (
          <View key={q.id} style={styles.question}>
            <ChoiceList
              legend={`${i + 1}. ${q.text}`}
              options={q.options}
              value={answers[q.id] ?? null}
              onChange={(optionId) => setAnswers({ ...answers, [q.id]: optionId })}
              disabled={!!result || checking}
              guessId={answers[q.id] ?? null}
              correctId={mark ? mark.correctOptionId : null}
            />
            {mark ? (
              <Text style={styles.text}>
                <Text style={styles.strong}>{mark.correct ? t('learn.recallRight') : t('learn.recallWrong', { answer: right?.text ?? '' })}</Text> {mark.why}
              </Text>
            ) : null}
          </View>
        )
      })}
      <View accessibilityLiveRegion="polite">{result ? <Text style={styles.strong}>{outcome(result)}</Text> : null}</View>
      {result ? null : (
        <View style={styles.actions}>
          <Button label={t('learn.skip')} variant="ghost" onPress={skip} disabled={checking} />
          <Button label={t('learn.check')} onPress={() => void check()} disabled={!complete || checking} />
        </View>
      )}
      {error ? (
        <Text role="alert" style={styles.error}>
          {t('learn.recallError')}
        </Text>
      ) : null}
    </Card>
  )
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.space[2] },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  question: { gap: tokens.space[2] },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: tokens.space[2] },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color.ink },
  strong: { fontFamily: fontFamily.bold },
  error: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.danger },
})
