import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'

export type TextLinkProps = {
  label: string
  onPress: () => void
  /** `link` opens another screen; `button` (default) acts here (switches a mode, shows a note). */
  role?: 'link' | 'button'
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

/** A text action: bold, ink and underlined, with a full-height touch target. */
export function TextLink({ label, onPress, role = 'button', disabled = false, style }: TextLinkProps) {
  return (
    <Pressable role={role} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={[styles.target, style]}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  target: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  label: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.ink, textDecorationLine: 'underline' },
})
