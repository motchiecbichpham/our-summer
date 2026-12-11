import { type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'

export type CalloutTone = 'warn' | 'insight'

const TONE_STYLE = {
  warn: { backgroundColor: tokens.color.amber, borderColor: tokens.color['line-strong'] },
  insight: { backgroundColor: tokens.color.green, borderColor: tokens.color['line-strong'] },
} as const

/** A boxed note under a title: `warn` for safety, `insight` for what happens and why. */
export function Callout({ tone, title, children }: { tone: CalloutTone; title: string; children: ReactNode }) {
  return (
    <View style={[styles.box, TONE_STYLE[tone]]}>
      <Text role="heading" style={styles.title}>
        {title}
      </Text>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { gap: tokens.space[2], padding: tokens.space[4], borderRadius: tokens.radius.lg, borderWidth: 1 },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.md, color: tokens.color.ink },
})
