// The cards that cover the work area (docs/specs/ai-basics.md, 4): the intro, the guess, "What happened?" and
// "Start again?". Each is a modal step: the board under it is read-only and hidden from screen readers.
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { type LearningGuess, type LearningOption } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { ChoiceList } from '../../lab/learning/ChoiceList'
import { Button, Card } from '../../ui'

export function IntroCard({ eyebrow, title, hook, intro, onGo }: { eyebrow: string; title: string; hook: string; intro: string; onGo: () => void }) {
  const { t } = useI18n()
  return (
    <Card eyebrow={eyebrow}>
      <Text role="heading" style={styles.title}>
        {title}
      </Text>
      <Text style={styles.strong}>{hook}</Text>
      <Text style={styles.text}>{intro}</Text>
      <Button label={t('ai.play.go')} onPress={onGo} />
    </Card>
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
    <Card>
      <Text role="heading" style={styles.title}>
        {t('learn.beforeTitle')}
      </Text>
      <ChoiceList legend={prediction.question} options={prediction.options} value={pick} onChange={setPick} disabled={busy} guessId={before} showGuessTag={before !== null} />
      <Button label={pick !== null && pick === before ? t('learn.keep') : t('learn.thatsMyGuess')} disabled={!pick || busy} onPress={() => pick && onGuess(pick)} />
    </Card>
  )
}

type WhatHappenedProps = { guessText: string; rightText: string; correct: boolean; why: string; onNext: () => void }

/** After the key moment: the guess against what happened, and why (Flow A, 6). */
export function WhatHappened({ guessText, rightText, correct, why, onNext }: WhatHappenedProps) {
  const { t } = useI18n()
  return (
    <Card>
      <Text role="heading" style={styles.title}>
        {t('labWhat.title')}
      </Text>
      <Text style={styles.strong}>{t(correct ? 'learn.whatGuessedRight' : 'learn.whatGuessedWrong', { option: guessText })}</Text>
      {correct ? null : <Text style={styles.strong}>{t('learn.happened', { option: rightText })}</Text>}
      <Text style={styles.text}>{why}</Text>
      <Button label={t('labWhat.next')} onPress={onNext} />
    </Card>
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
        <Button label={t('restart.no')} variant="ghost" onPress={onCancel} />
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  strong: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  actions: { gap: tokens.space[2] },
})
