import { type ReactNode } from 'react'
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'

export type CardProps = {
  children: ReactNode
  /** A small uppercase label above the content. */
  eyebrow?: string
  /** Draws an ink ring, as the coach marks do around the element they explain. */
  highlighted?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

export function Card({ children, eyebrow, highlighted = false, testID, style }: CardProps) {
  return (
    <View testID={testID} style={[styles.card, highlighted ? styles.highlighted : null, style]}>
      {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    padding: tokens.space[4],
    gap: tokens.space[2],
    borderRadius: tokens.radius.lg,
    borderWidth: 1,
    borderColor: tokens.color.line,
    backgroundColor: tokens.color.card,
  },
  highlighted: { borderWidth: 2, borderColor: tokens.color.ink },
  eyebrow: {
    fontFamily: fontFamily.bold,
    fontSize: tokens.font.xs,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: tokens.color.muted,
  },
})
