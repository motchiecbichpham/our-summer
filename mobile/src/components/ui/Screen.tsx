import { type ReactNode } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { tokens } from '../../theme/tokens'

export type ScreenProps = {
  children: ReactNode
  testID?: string
  /** Off for a screen that scrolls by itself (the lab keeps its bench in view): the children get the bare frame. */
  scroll?: boolean
  /** A bar kept above the content (ScreenHeader): it does not scroll away. */
  header?: ReactNode
}

/** A screen's frame: the page background, the safe area and a scrolling padded column. */
export function Screen({ children, testID, scroll = true, header }: ScreenProps) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']} testID={testID}>
      {header}
      {scroll ? (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={styles.fill}>{children}</View>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.color.bg },
  fill: { flex: 1 },
  content: { padding: tokens.space[4], gap: tokens.space[4] },
})
