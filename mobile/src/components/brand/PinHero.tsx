import { StyleSheet, View } from 'react-native'

import { tokens } from '../../theme/tokens'
import { PIN_ASPECT_RATIO, PinPicture } from './PinPicture'
import { SpeechBubble } from './SpeechBubble'

/** How high the bubble sits, as a share of Pin's height. */
const FACE_SHARE = 0.62

/** Pin standing in a scene, saying a line from its left. */
export function PinHero({ line, pinWidth }: { line: string; pinWidth: number }) {
  return (
    <View style={styles.row}>
      {/* Beside Pin's face, high on the drawing. */}
      <View style={[styles.bubble, { marginBottom: (pinWidth / PIN_ASPECT_RATIO) * FACE_SHARE }]}>
        <SpeechBubble>{line}</SpeechBubble>
      </View>
      <PinPicture width={pinWidth} />
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexGrow: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: tokens.space[4], paddingHorizontal: tokens.space[5], paddingBottom: tokens.space[6] },
  bubble: { flexShrink: 1, marginRight: -tokens.space[2] },
})
