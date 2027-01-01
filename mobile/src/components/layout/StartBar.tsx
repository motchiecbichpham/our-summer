import { type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { shadows } from '../../theme/shadows'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'

/** A detail page's main action, kept at the bottom of the screen above the tab bar; `hint` is a line under it. */
export function StartBar({ hint, children }: { hint?: string; children: ReactNode }) {
  return (
    <View style={styles.bar} testID="start-bar">
      {children}
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    gap: tokens.space[2],
    paddingTop: tokens.space[4],
    paddingHorizontal: tokens.space[5],
    paddingBottom: tokens.space[3],
    borderTopLeftRadius: tokens.radius.sheet,
    borderTopRightRadius: tokens.radius.sheet,
    backgroundColor: tokens.color.surface,
    ...shadows.bar,
  },
  hint: { ...text.small, textAlign: 'center' },
})
