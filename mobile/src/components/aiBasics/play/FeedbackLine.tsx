import { StyleSheet, Text, View } from 'react-native'

import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { feedbackIcons } from '../aiDisplay'
import { type FeedbackView } from './useAiPlay'

const TONE_STYLE = {
  error: { backgroundColor: tokens.color['red-tile'], borderColor: tokens.color['red-tile-line'] },
  warn: { backgroundColor: tokens.color.amber, borderColor: tokens.color['line-strong'] },
  ok: { backgroundColor: tokens.color.green, borderColor: tokens.color['line-strong'] },
} as const

/** The one line after a move (✕ / ⚠ / ✓), or the mode's hint before the first one. Read out when it changes. */
export function FeedbackLine({ feedback, hint }: { feedback: FeedbackView; hint: string }) {
  return (
    <View accessibilityLiveRegion="polite" style={[styles.box, feedback ? TONE_STYLE[feedback.tone] : null]}>
      {feedback ? (
        <View style={styles.row}>
          <Text style={styles.text} aria-hidden>
            {feedbackIcons[feedback.tone]}
          </Text>
          <Text style={[styles.text, styles.grow]}>{feedback.text}</Text>
        </View>
      ) : (
        <Text style={styles.hint}>{hint}</Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { padding: tokens.space[3], borderRadius: tokens.radius.default, borderWidth: 1, borderColor: tokens.color.line },
  row: { flexDirection: 'row', gap: tokens.space[2] },
  grow: { flex: 1 },
  text: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color.ink },
  hint: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color.muted },
})
