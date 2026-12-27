// The cards over the bench (docs/specs/experiment-practice.md, lab-learning-loop.md 4.2): the intro and "What happened?".
import { StyleSheet, Text } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { type LabSession } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { Button, Card } from '../../ui'
import { SafetyCallout } from '../SafetyCallout'

type LabIntroProps = {
  session: LabSession
  /** Items are tapped, not dragged (a screen reader, no 3D). */
  tapActions: boolean
  onStart: () => void
}

export function LabIntroCard({ session, tapActions, onStart }: LabIntroProps) {
  const { t } = useI18n()
  const { experiment } = session
  return (
    <Card eyebrow={t('labIntro.title')}>
      <Text role="heading" style={styles.title}>
        {experiment.name}
      </Text>
      <Text style={styles.strong}>{experiment.shortDescription}</Text>
      <Text style={styles.text}>{t(tapActions ? 'mobile.lab.introBodyTap' : 'mobile.lab.introBody')}</Text>
      <SafetyCallout notes={session.safety} needsAdult={experiment.needsAdult} />
      <Button label={t('labIntro.go')} onPress={onStart} />
    </Card>
  )
}

type WhatHappenedProps = {
  phenomenon: string
  /** This attempt's guess before the last step, to compare with what happened (FR-5). */
  guess: { text: string; correct: boolean } | null
  onNext: () => void
}

export function WhatHappenedCard({ phenomenon, guess, onNext }: WhatHappenedProps) {
  const { t } = useI18n()
  return (
    <Card>
      <Text role="heading" style={styles.title}>
        {t('labWhat.title')}
      </Text>
      {guess ? (
        <Text style={[styles.strong, guess.correct ? styles.right : null]}>
          {t(guess.correct ? 'learn.whatGuessedRight' : 'learn.whatGuessedWrong', { option: guess.text })}
        </Text>
      ) : null}
      <Text style={styles.text}>{phenomenon}</Text>
      <Button label={t('labWhat.next')} onPress={onNext} />
    </Card>
  )
}

const styles = StyleSheet.create({
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  strong: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  right: { color: tokens.color['success-ink'] },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
