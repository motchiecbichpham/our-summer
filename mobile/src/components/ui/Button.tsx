import { useState } from 'react'
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'

import { solidEdge } from '../../theme/shadows'
import { centred, text } from '../../theme/text'
import { DISABLED_OPACITY, MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Icon, splitArrows, type IconName } from './Icon'

export type ButtonVariant = 'primary' | 'secondary'

const HEIGHT = 56
const ICON_SIZE = 22
const COMPACT_ICON_SIZE = 18
/** The coloured edge under the button; pressing sinks the button onto it. */
const EDGE = 5
const PRESSED_EDGE = 1

export type ButtonProps = {
  label: string
  onPress: () => void
  /** `primary` (default): the screen's main action, yellow. `secondary`: any other, white with an outline. */
  variant?: ButtonVariant
  disabled?: boolean
  /** Set on a button that folds or unfolds something: read out as expanded or collapsed. */
  expanded?: boolean
  /** An icon before the label. */
  icon?: IconName
  /** Read out instead of `label` when the label alone is not enough. */
  accessibilityLabel?: string
  /** Lower, with smaller text, for a bar or a card with little room; the touch target stays. */
  compact?: boolean
  /** `link` when it opens another screen by its name; `button` (default) otherwise. */
  role?: 'button' | 'link'
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** The app's button. The ← and → of shared (web) texts are left out: here a button's shape says it can be pressed. */
export function Button({ label, onPress, variant = 'primary', disabled = false, expanded, icon, accessibilityLabel, compact = false, role = 'button', testID, style }: ButtonProps) {
  // Kept in state rather than Pressable's style callback so the pressed look can be checked in render tests.
  const [pressed, setPressed] = useState(false)
  const sunk = pressed && !disabled
  const edgeColor = variant === 'primary' ? tokens.color['sun-deep'] : tokens.color.line
  return (
    <Pressable
      role={role}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={expanded === undefined ? { disabled } : { disabled, expanded }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      testID={testID}
      style={[
        styles.base,
        styles[variant],
        solidEdge(edgeColor, sunk ? PRESSED_EDGE : EDGE),
        sunk ? styles.sunk : null,
        disabled ? styles.disabled : null,
        compact ? styles.compact : null,
        style,
      ]}
    >
      <View style={styles.row}>
        {icon ? <Icon name={icon} size={compact ? COMPACT_ICON_SIZE : ICON_SIZE} color={variant === 'secondary' ? tokens.color.purple : tokens.color.ink} /> : null}
        <Text style={[styles.label, compact ? styles.compactLabel : null]}>{splitArrows(label).text}</Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    minHeight: HEIGHT,
    paddingHorizontal: tokens.space[4],
    paddingVertical: tokens.space[2],
    // Room for the edge, which takes no space of its own.
    marginBottom: EDGE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radius.button,
    borderWidth: 2,
  },
  primary: { backgroundColor: tokens.color.sun, borderColor: tokens.color.sun },
  secondary: { backgroundColor: tokens.color.surface, borderColor: tokens.color.line },
  sunk: { transform: [{ translateY: EDGE - PRESSED_EDGE }] },
  disabled: { opacity: DISABLED_OPACITY },
  compact: { minWidth: MIN_TOUCH_TARGET, minHeight: MIN_TOUCH_TARGET, paddingHorizontal: tokens.space[3], paddingVertical: tokens.space[1], borderRadius: tokens.radius.tile },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: tokens.space[2] },
  label: { ...centred(text.button), flexShrink: 1, textAlign: 'center' },
  compactLabel: centred(text.cardTitle),
})
