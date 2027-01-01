import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { AGE_GROUPS, ageButtonKeys, type AgeGroup } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { Button, Card } from '../ui'

export type AgeQuestionProps = {
  /** Saves the range; resolves false when it could not be saved. */
  onPick: (ageGroup: AgeGroup) => Promise<boolean>
}

/** Accounts made before sign-up asked the age range answer it here, in one tap (docs/specs/home-onboarding.md). */
export function AgeQuestion({ onPick }: AgeQuestionProps) {
  const { t } = useI18n()
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  const pick = async (ageGroup: AgeGroup) => {
    if (pending) return
    setPending(true)
    setFailed(false)
    const saved = await onPick(ageGroup)
    setPending(false)
    setFailed(!saved)
  }

  return (
    <Card style={styles.box}>
      <Text style={styles.question}>{t('start.askAge')}</Text>
      <View style={styles.choices}>
        {AGE_GROUPS.map((ageGroup) => (
          <Button
            key={ageGroup}
            label={t(ageButtonKeys[ageGroup])}
            variant="secondary"
            disabled={pending}
            onPress={() => void pick(ageGroup)}
            style={styles.choice}
          />
        ))}
      </View>
      {failed ? (
        <Text role="alert" style={styles.error}>
          {t('start.ageSaveError')}
        </Text>
      ) : null}
    </Card>
  )
}

const styles = StyleSheet.create({
  box: { gap: tokens.space[3] },
  question: text.lead,
  choices: { flexDirection: 'row', gap: tokens.space[2] },
  choice: { flex: 1 },
  error: { ...text.small, color: tokens.color.danger },
})
