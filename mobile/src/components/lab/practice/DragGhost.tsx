import { StyleSheet, Text, View } from 'react-native'

import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { frontViewUrl } from '../../hub/hubViews'
import { SvgImage } from '../../ui'
import { type DragGhost as Ghost, type Point } from './useBenchDrag'

const SIZE = 64

type DragGhostProps = { ghost: Ghost; hubDevice: string; /** The window position of the view it is drawn in. */ origin: Point }

/** The dragged item under the finger, with the units poured while pouring. Touches go through it. */
export function DragGhost({ ghost, hubDevice, origin }: DragGhostProps) {
  return (
    <View
      pointerEvents="none"
      testID="lab-drag-ghost"
      style={[styles.ghost, { left: ghost.at.x - origin.x - SIZE / 2, top: ghost.at.y - origin.y - SIZE / 2 }]}
    >
      <SvgImage url={frontViewUrl(hubDevice)} size={SIZE} />
      {ghost.units !== null ? <Text style={styles.units}>{ghost.units}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  ghost: {
    position: 'absolute',
    alignItems: 'center',
    opacity: 0.85,
    zIndex: 10,
    elevation: 6,
  },
  units: {
    fontFamily: fontFamily.bold,
    fontSize: tokens.font.sm,
    color: tokens.color.ink,
    backgroundColor: tokens.color.raised,
    paddingHorizontal: tokens.space[1],
    borderRadius: tokens.radius.default,
  },
})
