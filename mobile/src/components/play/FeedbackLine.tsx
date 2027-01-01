import { StyleSheet, Text, View } from 'react-native'

import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { PinSays } from '../brand/PinSays'

/** A ✕ / ⚠ / ✓ always comes with the colour (NFR-3). */
export const FEEDBACK_ICONS = { error: '✕', warn: '⚠', ok: '✓' } as const
const COLORS = { error: tokens.color['coral-ink'], warn: tokens.color['sun-ink'], ok: tokens.color['green-ink'] } as const

/** `plain`: Pin's own words, without a mark. */
export type Feedback = { tone: keyof typeof FEEDBACK_ICONS | 'plain'; text: string }

/** What Pin says after a move (✕ / ⚠ / ✓), or the hint before the first one. Read out when it changes. */
export function FeedbackLine({ feedback, hint }: { feedback: Feedback | null; hint: string }) {
  return (
    <PinSays>
      <View accessibilityLiveRegion="polite" style={styles.row}>
        {feedback && feedback.tone !== 'plain' ? (
          <Text aria-hidden style={[styles.text, { color: COLORS[feedback.tone] }]}>
            {FEEDBACK_ICONS[feedback.tone]}
          </Text>
        ) : null}
        <Text style={[styles.text, styles.grow]}>{feedback ? feedback.text : hint}</Text>
      </View>
    </PinSays>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: tokens.space[2] },
  grow: { flex: 1 },
  text: { ...text.body, color: tokens.color.ink },
})
