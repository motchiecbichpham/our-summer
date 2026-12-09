import { type ReactNode } from 'react'
import { ScrollView, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { tokens } from '../../theme/tokens'

export type ScreenProps = { children: ReactNode; testID?: string }

/** A screen's frame: the page background, the safe area and a scrolling padded column. */
export function Screen({ children, testID }: ScreenProps) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']} testID={testID}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.bg },
  content: { padding: tokens.space[4], gap: tokens.space[4] },
})
