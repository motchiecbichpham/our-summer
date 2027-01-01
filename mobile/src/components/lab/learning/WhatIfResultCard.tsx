import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { type LearningOption, type WhatIfResult } from '../../../shared'
import { text } from '../../../theme/text'
import { tokens } from '../../../theme/tokens'
import { Button } from '../../ui'

type WhatIfResultCardProps = {
  whatIf: { label: string; options: LearningOption[] }
  guessOptionId: string
  /** null while saving, or when the save failed (`failed`). */
  result: WhatIfResult | null
  failed: boolean
  onBack: () => void
}

/** A What if is done (docs/specs/lab-learning-loop.md, 4.3): the guess, what happened and why. The lab's and AI Basics'. */
export function WhatIfResultCard({ whatIf, guessOptionId, result, failed, onBack }: WhatIfResultCardProps) {
  const { t } = useI18n()
  const text = (id: string | undefined) => whatIf.options.find((o) => o.id === id)?.text ?? ''
  return (
    <>
      <Text role="heading" style={styles.title}>
        {whatIf.label}
      </Text>
      <View accessibilityLiveRegion="polite" style={styles.main}>
        <Text style={styles.strong}>
          {t('learn.youGuessed', { option: text(guessOptionId) })} {result ? (result.correct ? '✓' : '✗') : ''}
        </Text>
        {result ? <Text style={styles.strong}>{t('learn.happened', { option: text(result.correctOptionId) })}</Text> : null}
        {result ? <Text style={styles.text}>{result.why}</Text> : null}
        {failed ? (
          <Text role="alert" style={styles.error}>
            {t('learn.whatIfSaveError')}
          </Text>
        ) : null}
      </View>
      <Button label={t('learn.backToResults')} onPress={onBack} />
    </>
  )
}

const styles = StyleSheet.create({
  main: { gap: tokens.space[3] },
  title: { ...text.heading, color: tokens.color.ink },
  strong: { ...text.strong, color: tokens.color.ink },
  text: { ...text.body, color: tokens.color.body },
  error: { ...text.label, color: tokens.color.danger },
})
