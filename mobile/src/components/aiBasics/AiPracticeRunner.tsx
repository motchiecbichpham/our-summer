import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { postAiPracticeAnswer } from '../../api/aiBasics'
import { useI18n } from '../../i18n/useI18n'
import { currentItem, isReturning, nextPracticeItem, startPracticeRun, type AiPracticeItem, type AiPracticeResult } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { ChoiceList } from '../lab/learning/ChoiceList'
import { Line } from './LessonGuide'
import { Button, Card, Pill, ProgressBar } from '../ui'

const PROGRESS_HEIGHT = 16

type AiPracticeRunnerProps = {
  items: AiPracticeItem[]
  /** What to remember, shown at the end; null for a mix. */
  bigIdea: string | null
  /** A mix says which lesson each question comes from. */
  mixed: boolean
  onAgain: () => void
  exitLabel: string
  onExit: () => void
}

/** Practice, one question at a time: answer, see why, and meet a missed one again at the end. */
export function AiPracticeRunner({ items, bigIdea, mixed, onAgain, exitLabel, onExit }: AiPracticeRunnerProps) {
  const { t } = useI18n()
  const [run, setRun] = useState(() => startPracticeRun(items))
  const item = currentItem(run)

  if (!item) {
    return (
      <Card>
        <Text role="heading" style={text.heading}>
          {t('ai.practice.doneTitle')}
        </Text>
        <Text style={styles.text}>{t('ai.practice.score', { n: run.firstTry, total: run.total })}</Text>
        {bigIdea ? <Line label={t('ai.practice.remember')} value={bigIdea} /> : null}
        <Button label={exitLabel} onPress={onExit} />
        <Button label={t('ai.practice.again')} variant="secondary" onPress={onAgain} />
      </Card>
    )
  }

  const total = run.queue.length
  const progress = t('ai.practice.progress', { n: run.at + 1, total })
  return (
    <>
      <View style={styles.progress}>
        <Text style={text.strong}>{progress}</Text>
        <ProgressBar ratio={run.at / total} color="green" height={PROGRESS_HEIGHT} a11y={{ label: t('ai.practice.progressLabel'), max: total, now: run.at, text: progress }} />
      </View>
      <Question key={run.at} item={item} returning={isReturning(run)} mixed={mixed} onNext={(correct) => setRun(nextPracticeItem(run, correct))} />
    </>
  )
}

type QuestionProps = { item: AiPracticeItem; returning: boolean; mixed: boolean; onNext: (correct: boolean) => void }

function Question({ item, returning, mixed, onNext }: QuestionProps) {
  const { t, lang } = useI18n()
  const [pick, setPick] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState(false)
  const [result, setResult] = useState<AiPracticeResult | null>(null)
  const right = item.options.find((o) => o.id === result?.correctOptionId)?.text ?? ''

  const check = async () => {
    if (!pick || checking) return
    setChecking(true)
    setError(false)
    try {
      setResult(await postAiPracticeAnswer(item.lesson.slug, item.id, pick, lang))
    } catch {
      setError(true)
    } finally {
      setChecking(false)
    }
  }

  return (
    <Card>
      <View style={styles.tags}>
        {returning ? <Pill label={t('ai.practice.onceMore')} tone="sun" /> : null}
        {!returning && !mixed ? <Pill label={t(item.hint ? 'ai.practice.withHelp' : 'ai.practice.alone')} tone="purple" /> : null}
        {mixed ? <Pill label={t('ai.practice.from', { title: item.lesson.title })} tone="sky" /> : null}
      </View>
      <ChoiceList legend={item.question} about={item.text} options={item.options} value={pick} onChange={setPick} disabled={checking || result !== null} guessId={pick} correctId={result?.correctOptionId ?? null} />
      {item.hint && !result ? <Text style={styles.text}>{t('ai.practice.hint', { hint: item.hint })}</Text> : null}
      <View accessibilityLiveRegion="polite">
        {result ? (
          <Text style={styles.text}>
            <Text style={styles.strong}>{result.correct ? t('learn.recallRight') : t('learn.recallWrong', { answer: right })}</Text> {result.why}
            {!result.correct && !returning ? ` ${t('ai.practice.comesBack')}` : ''}
          </Text>
        ) : null}
      </View>
      {error ? (
        <Text role="alert" style={styles.error}>
          {t('ai.practice.answerError')}
        </Text>
      ) : null}
      {result ? <Button label={t('ai.practice.next')} onPress={() => onNext(result.correct)} /> : <Button label={t('learn.check')} disabled={!pick || checking} onPress={() => void check()} />}
    </Card>
  )
}

const styles = StyleSheet.create({
  progress: { gap: tokens.space[2] },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  text: { ...text.body, color: tokens.color.ink },
  strong: { fontFamily: fontFamily.strong },
  error: { ...text.label, color: tokens.color.danger },
})
