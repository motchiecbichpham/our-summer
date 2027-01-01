import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native'

import { text } from '../../theme/text'
import { DISABLED_OPACITY, MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { splitArrows } from './Icon'

export type TextLinkProps = {
  label: string
  onPress: () => void
  /** `link` opens another screen; `button` (default) acts here (switches a mode, shows a note). */
  role?: 'link' | 'button'
  disabled?: boolean
  /** For an action that can't be undone. */
  danger?: boolean
  style?: StyleProp<ViewStyle>
}

/** A text action: purple, with a full-height touch target. */
export function TextLink({ label, onPress, role = 'button', disabled = false, danger = false, style }: TextLinkProps) {
  return (
    <Pressable role={role} accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={[styles.target, disabled ? styles.disabled : null, style]}>
      <Text style={[styles.label, danger ? styles.danger : null]}>{splitArrows(label).text}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  target: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  disabled: { opacity: DISABLED_OPACITY },
  label: { ...text.strong, color: tokens.color['purple-ink'], textAlign: 'center' },
  danger: { color: tokens.color.danger },
})
