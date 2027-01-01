import { ActivityIndicator, StyleSheet, View } from 'react-native'

import { tokens } from '../../theme/tokens'

export type SpinnerProps = {
  /** What is loading, read out by screen readers ("Loading your first mission"). */
  label: string
}

export function Spinner({ label }: SpinnerProps) {
  return (
    <View accessible role="progressbar" accessibilityLabel={label} style={styles.box}>
      <ActivityIndicator size="large" color={tokens.color.purple} />
    </View>
  )
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', paddingVertical: tokens.space[7] },
})
