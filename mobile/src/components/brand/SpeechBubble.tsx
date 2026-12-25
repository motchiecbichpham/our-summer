import { StyleSheet, Text, View } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'

const TAIL = 12
const BORDER = 1.5

/** Pin's speech bubble, its tail pointing right at Pin. Read once as plain text. */
export function SpeechBubble({ text }: { text: string }) {
  return (
    <View style={styles.bubble}>
      <Text style={styles.text}>{text}</Text>
      {/* A square turned 45°, outlined on its two outer sides, covering the bubble's border where they meet. */}
      <View style={styles.tail} aria-hidden />
    </View>
  )
}

const styles = StyleSheet.create({
  bubble: {
    flexShrink: 1,
    paddingVertical: tokens.space[2],
    paddingHorizontal: tokens.space[3],
    borderRadius: tokens.radius.lg,
    borderWidth: BORDER,
    borderColor: tokens.color.ink,
    backgroundColor: tokens.color.raised,
  },
  text: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  tail: {
    position: 'absolute',
    right: -TAIL / 2 - BORDER,
    top: '50%',
    marginTop: -TAIL / 2,
    width: TAIL,
    height: TAIL,
    borderTopWidth: BORDER,
    borderRightWidth: BORDER,
    borderColor: tokens.color.ink,
    backgroundColor: tokens.color.raised,
    transform: [{ rotate: '45deg' }],
  },
})
