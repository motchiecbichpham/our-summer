// What the covers of an activity hold, the lab's and the AI lessons' (docs/specs/ai-basics.md, 4): the intro, the guess, "What happened?" and
// "Start again?". Each is a modal step: the board under it is read-only and hidden from screen readers.
import { useState, type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type LearningGuess, type LearningOption } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { ChoiceList } from '../lab/learning/ChoiceList'
import { Button, Card } from '../ui'

type IntroCardProps = { eyebrow: string; title: string; hook: string; intro: string; onGo: () => void; children?: ReactNode }

/** `children` come between the hook and how to play (an AI lesson's worked example). */
export function IntroCard({ eyebrow, title, hook, intro, onGo, children }: IntroCardProps) {
  const { t } = useI18n()
  return (
    <>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text role="heading" style={styles.title}>
        {title}
      </Text>
      <Text style={styles.strong}>{hook}</Text>
      {children}
      <Text style={styles.text}>{intro}</Text>
      <Button label={t('ai.play.go')} onPress={onGo} />
    </>
  )
}

/** The AI lesson's and the lab's guess: the question, and a guess made before, if any. */
type Prediction = { question: string; options: LearningOption[]; myGuess: LearningGuess | null }

/** Before the key moment: the student commits to a guess; one made on the detail page is already picked. */
export function GuessCard({ prediction, busy, onGuess }: { prediction: Prediction; busy: boolean; onGuess: (optionId: string) => void }) {
  const { t } = useI18n()
  const before = prediction.myGuess?.optionId ?? null
  const [pick, setPick] = useState<string | null>(before)
  return (
    <>
      <Text style={styles.eyebrow}>{t('learn.beforeTitle')}</Text>
      <ChoiceList legend={prediction.question} options={prediction.options} value={pick} onChange={setPick} disabled={busy} guessId={before} showGuessTag={before !== null} />
      <Text style={text.body}>{t('mobile.lab.guessNote')}</Text>
      <Button label={pick !== null && pick === before ? t('learn.keep') : t('learn.thatsMyGuess')} disabled={!pick || busy} onPress={() => pick && onGuess(pick)} />
    </>
  )
}

type WhatHappenedProps = { guessText: string; rightText: string; correct: boolean; why: string; onNext: () => void }

/** After the key moment: the guess against what happened, and why (Flow A, 6). */
export function WhatHappened({ guessText, rightText, correct, why, onNext }: WhatHappenedProps) {
  const { t } = useI18n()
  return (
    <>
      <Text role="heading" style={styles.title}>
        {t('labWhat.title')}
      </Text>
      <Text style={styles.strong}>{t(correct ? 'learn.whatGuessedRight' : 'learn.whatGuessedWrong', { option: guessText })}</Text>
      {correct ? null : <Text style={styles.strong}>{t('learn.happened', { option: rightText })}</Text>}
      <Text style={styles.text}>{why}</Text>
      <Button label={t('labWhat.next')} onPress={onNext} />
    </>
  )
}

export function RestartCard({ body, pending, onRestart, onCancel }: { body: string; pending: boolean; onRestart: () => void; onCancel: () => void }) {
  const { t } = useI18n()
  return (
    <Card>
      <Text role="heading" style={styles.title}>
        {t('restart.title')}
      </Text>
      <Text style={styles.text}>{body}</Text>
      <View style={styles.actions}>
        <Button label={t('restart.yes')} onPress={onRestart} disabled={pending} />
        <Button label={t('restart.no')} variant="secondary" onPress={onCancel} />
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({
  eyebrow: { ...text.smallStrong, color: tokens.color['purple-ink'] },
  title: text.lead,
  strong: { ...text.strong, color: tokens.color.ink },
  text: { ...text.body, color: tokens.color.body },
  actions: { gap: tokens.space[2] },
})
