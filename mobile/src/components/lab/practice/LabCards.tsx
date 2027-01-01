// The cards over the bench (docs/specs/experiment-practice.md, lab-learning-loop.md 4.2): the intro and "What happened?".
import { StyleSheet, Text } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { type LabSession } from '../../../shared'
import { text } from '../../../theme/text'
import { tokens } from '../../../theme/tokens'
import { Button } from '../../ui'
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
    <>
      <Text style={styles.eyebrow}>{t('labIntro.title')}</Text>
      <Text role="heading" style={styles.title}>
        {experiment.name}
      </Text>
      <Text style={styles.strong}>{experiment.shortDescription}</Text>
      <Text style={styles.text}>{t(tapActions ? 'mobile.lab.introBodyTap' : 'mobile.lab.introBody')}</Text>
      <SafetyCallout notes={session.safety} needsAdult={experiment.needsAdult} />
      <Button label={t('labIntro.go')} onPress={onStart} />
    </>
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
    <>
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
    </>
  )
}

const styles = StyleSheet.create({
  eyebrow: { ...text.smallStrong, color: tokens.color['purple-ink'] },
  title: text.lead,
  strong: { ...text.strong, color: tokens.color.ink },
  right: { color: tokens.color['green-ink'] },
  text: { ...text.body, color: tokens.color.body },
})
