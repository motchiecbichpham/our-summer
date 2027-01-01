import { type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'

const TAIL = 16

/** Pin's speech bubble, its tail pointing right at Pin: a line of text, or any children. */
export function SpeechBubble({ children }: { children: ReactNode }) {
  return (
    <View style={styles.bubble}>
      <View style={styles.tail} aria-hidden />
      {typeof children === 'string' ? <Text style={text.strong}>{children}</Text> : children}
    </View>
  )
}

const styles = StyleSheet.create({
  bubble: {
    flexShrink: 1,
    paddingVertical: tokens.space[2],
    paddingHorizontal: tokens.space[4],
    borderRadius: tokens.radius.button,
    backgroundColor: tokens.color.surface,
  },
  // A square turned 45°, half under the bubble.
  tail: {
    position: 'absolute',
    right: -TAIL * 0.45,
    top: '50%',
    marginTop: -TAIL / 2,
    width: TAIL,
    height: TAIL,
    borderRadius: 3,
    backgroundColor: tokens.color.surface,
    transform: [{ rotate: '45deg' }],
  },
})
