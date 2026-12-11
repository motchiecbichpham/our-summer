import { View } from 'react-native'

import { board } from './boardStyles'

const FULL = 100

/** A thin bar for a percent; the number is always also shown in text, so the bar is hidden from screen readers. */
export function Meter({ percent }: { percent: number }) {
  const filled = Math.max(0, Math.min(FULL, percent))
  return (
    <View style={board.meter} aria-hidden>
      <View style={[board.meterFill, { flex: filled }]} />
      <View style={{ flex: FULL - filled }} />
    </View>
  )
}
