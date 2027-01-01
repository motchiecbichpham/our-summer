import { StyleSheet, View } from 'react-native'

import { tokens } from '../../theme/tokens'
import { Icon, type IconName } from './Icon'
import { TONES, type Tone } from './Pill'

const ICON_RATIO = 0.52
const DEFAULT_SIZE = 44

/** An icon on its own soft rounded tile. Decorative: the text beside it says what it is. */
export function IconTile({ icon, tone, size = DEFAULT_SIZE }: { icon: IconName; tone: Tone; size?: number }) {
  return (
    <View aria-hidden style={[styles.tile, { width: size, height: size, backgroundColor: tokens.color[TONES[tone].soft] }]}>
      <Icon name={icon} size={Math.round(size * ICON_RATIO)} color={tokens.color[TONES[tone].ink]} />
    </View>
  )
}

const styles = StyleSheet.create({ tile: { flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderRadius: tokens.radius.tile } })
