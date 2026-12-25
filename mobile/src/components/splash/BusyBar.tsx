import { useEffect, useRef } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'

import { tokens } from '../../theme/tokens'

const BAR_HEIGHT = 10
/** The sliding part's share of the track. */
const SEGMENT_SHARE = 0.4
/** One slide across the track. */
const SLIDE_MS = 1200

export type BusyBarProps = {
  /** The track's width in points. */
  width: number
  /** Still, with the reduced-motion setting on (spec E-5). */
  still: boolean
}

/** A bar that slides without counting: the wait can't be measured (docs/specs/mobile-splash-login-home.md, "Splash"). */
export function BusyBar({ width, still }: BusyBarProps) {
  const progress = useRef(new Animated.Value(0)).current
  const segment = width * SEGMENT_SHARE

  useEffect(() => {
    if (still) {
      progress.setValue(0)
      return undefined
    }
    const loop = Animated.loop(
      Animated.timing(progress, { toValue: 1, duration: SLIDE_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    )
    loop.start()
    return () => loop.stop()
  }, [still, progress])

  const translateX = still ? 0 : progress.interpolate({ inputRange: [0, 1], outputRange: [-segment, width] })

  return (
    <View testID="busy-bar" style={[styles.track, { width }]} aria-hidden>
      <Animated.View style={[styles.segment, { width: segment, transform: [{ translateX }] }]} />
    </View>
  )
}

const styles = StyleSheet.create({
  track: {
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.raised,
    overflow: 'hidden',
  },
  segment: { height: '100%', borderRadius: BAR_HEIGHT / 2, backgroundColor: tokens.color['green-2'] },
})
