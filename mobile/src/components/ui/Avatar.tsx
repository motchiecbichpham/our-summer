import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'

/** The letter's size against the circle's, the same at every size. */
const INITIAL_RATIO = 0.45
const BORDER_WIDTH = 2

/** The avatar's letter: the nickname's first character (an emoji stays whole), upper-cased. */
export function initialOf(nickname: string): string {
  const [first] = Array.from(nickname.trim())
  return first ? first.toLocaleUpperCase() : '?'
}

export type AvatarProps = {
  nickname: string
  /** The circle's diameter. */
  size: number
  style?: StyleProp<ViewStyle>
}

/** The student's avatar (accounts have no picture): the nickname's first letter in an amber circle. Decorative. */
export function Avatar({ nickname, size, style }: AvatarProps) {
  return (
    <View aria-hidden testID="avatar" style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }, style]}>
      <Text style={[styles.initial, { fontSize: Math.round(size * INITIAL_RATIO) }]}>{initialOf(nickname)}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDER_WIDTH,
    borderColor: tokens.color.ink,
    backgroundColor: tokens.color.amber,
  },
  initial: { fontFamily: fontFamily.extraBold, color: tokens.color.ink },
})
