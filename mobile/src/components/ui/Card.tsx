import { type ReactNode } from 'react'
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'

import { shadows } from '../../theme/shadows'
import { text } from '../../theme/text'
import { tokens, type ColorName } from '../../theme/tokens'

export type CardProps = {
  children: ReactNode
  /** The card's title, above the content. */
  title?: string
  /** Another background (a soft tint): the card is then flat. */
  tint?: ColorName
  /** Draws a ring, as the coach marks do around the element they explain. */
  highlighted?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

export function Card({ children, title, tint, highlighted = false, testID, style }: CardProps) {
  return (
    <View testID={testID} style={[styles.card, tint ? { backgroundColor: tokens.color[tint] } : shadows.card, highlighted ? styles.highlighted : null, style]}>
      {title ? (
        <Text role="heading" style={text.heading}>
          {title}
        </Text>
      ) : null}
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    padding: tokens.space[4],
    gap: tokens.space[2],
    borderRadius: tokens.radius.card,
    // Always there, so the ring doesn't move the content.
    borderWidth: 3,
    borderColor: 'transparent',
    backgroundColor: tokens.color.surface,
  },
  highlighted: { borderColor: tokens.color.purple },
})
