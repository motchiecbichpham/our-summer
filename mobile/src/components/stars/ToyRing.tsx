import { StyleSheet, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'

import { tokens } from '../../theme/tokens'
import { ToyImage } from './ToyImage'

const RING_SIZE = 80
const STROKE = 5
const TOY_SIZE = 48
const RADIUS = (RING_SIZE - STROKE) / 2
const LENGTH = 2 * Math.PI * RADIUS
const CENTRE = RING_SIZE / 2

/** A toy inside its progress ring, filled clockwise from the top. Decorative: the badge around it is read out. */
export function ToyRing({ url, ratio, locked }: { url: string; ratio: number; locked: boolean }) {
  return (
    <View aria-hidden style={styles.ring}>
      <Svg width={RING_SIZE} height={RING_SIZE} style={StyleSheet.absoluteFill}>
        <Circle cx={CENTRE} cy={CENTRE} r={RADIUS} stroke={tokens.color.line} strokeWidth={STROKE} fill="none" />
        {ratio > 0 ? (
          <Circle
            cx={CENTRE}
            cy={CENTRE}
            r={RADIUS}
            stroke={tokens.color.success}
            strokeWidth={STROKE}
            strokeDasharray={[LENGTH * ratio, LENGTH]}
            transform={`rotate(-90 ${CENTRE} ${CENTRE})`}
            fill="none"
          />
        ) : null}
      </Svg>
      <ToyImage url={url} size={TOY_SIZE} locked={locked} />
    </View>
  )
}

const styles = StyleSheet.create({
  ring: { width: RING_SIZE, height: RING_SIZE, alignItems: 'center', justifyContent: 'center' },
})
