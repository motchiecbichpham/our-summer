import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { Button } from './Button'

export type ErrorStateProps = {
  /** Already translated. */
  message: string
  onRetry: () => void
  /** Defaults to "Try again". */
  retryLabel?: string
}

/** A failed load (or no network) with a retry. Read out when it appears. */
export function ErrorState({ message, onRetry, retryLabel }: ErrorStateProps) {
  const { t } = useI18n()
  return (
    <View style={styles.box}>
      <Text role="alert" accessibilityLiveRegion="polite" style={styles.message}>
        {message}
      </Text>
      <Button label={retryLabel ?? t('mobile.retry')} onPress={onRetry} variant="secondary" style={styles.retry} />
    </View>
  )
}

const styles = StyleSheet.create({
  box: {
    gap: tokens.space[3],
    padding: tokens.space[4],
    borderRadius: tokens.radius.card,
    backgroundColor: tokens.color['coral-soft'],
  },
  message: { ...text.strong, color: tokens.color['coral-ink'] },
  retry: { alignSelf: 'flex-start' },
})
