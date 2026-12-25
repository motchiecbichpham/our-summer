import { useEffect, useRef, useState } from 'react'
import { Animated, Image, StyleSheet, View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useSession } from '../../auth/useSession'
import { useI18n } from '../../i18n/useI18n'
import { tokens } from '../../theme/tokens'
import { FloatingTiles } from '../brand/FloatingTiles'
import { PinPicture } from '../brand/PinPicture'
import { SPLASH_SCENE, SPLASH_SCENE_ASPECT_RATIO, type TileSpot } from '../brand/sceneArt'
import { useReducedMotion } from '../brand/useReducedMotion'
import { BusyBar } from './BusyBar'
import { SPLASH_PIN_WIDTH } from './splashArt'

/** How long the splash takes to fade once the session is known. */
export const SPLASH_FADE_MS = 200

/** The busy bar's share of the screen width. */
const BAR_SHARE = 0.6

const TILES: readonly TileSpot[] = [
  { kind: 'flask', x: 0.18, y: 0.33, size: 64, tilt: -10 },
  { kind: 'bolt', x: 0.82, y: 0.31, size: 64, tilt: 12 },
  { kind: 'atom', x: 0.84, y: 0.65, size: 56, tilt: -8 },
]

/**
 * The in-app splash (docs/specs/mobile-splash-login-home.md, "Splash"): it takes over from the native one with Pin in
 * the same place, draws the meadow and the path around Pin and a busy bar at the bottom, and stays over the app until
 * the session is known. Then it fades out, or goes at once with reduced motion. It never comes back in the same run.
 */
export function LaunchSplash() {
  const session = useSession()
  const reducedMotion = useReducedMotion()
  const opacity = useRef(new Animated.Value(1)).current
  const [gone, setGone] = useState(false)
  const known = session.status !== 'loading'

  useEffect(() => {
    if (!known || gone || reducedMotion === null) return undefined
    if (reducedMotion) {
      setGone(true)
      return undefined
    }
    const fade = Animated.timing(opacity, { toValue: 0, duration: SPLASH_FADE_MS, useNativeDriver: true })
    fade.start(() => setGone(true))
    return () => fade.stop()
  }, [known, gone, reducedMotion, opacity])

  if (gone) return null
  return (
    <Animated.View testID="launch-splash" pointerEvents={known ? 'none' : 'auto'} style={[StyleSheet.absoluteFill, { opacity }]}>
      <SplashScene still={reducedMotion !== false} />
    </Animated.View>
  )
}

/** What the splash draws: the scene, the tiles, Pin at the centre and the busy bar. `still` stops the bar. */
export function SplashScene({ still }: { still: boolean }) {
  const { t } = useI18n()
  const { width, height } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  // The scene is as wide as the screen and centred on it, so Pin's spot meets Pin at the centre.
  const sceneHeight = width / SPLASH_SCENE_ASPECT_RATIO
  return (
    <View style={[StyleSheet.absoluteFill, styles.screen]}>
      <Image
        source={SPLASH_SCENE}
        accessible={false}
        aria-hidden
        style={[styles.scene, { width, height: sceneHeight, top: (height - sceneHeight) / 2 }]}
      />
      <FloatingTiles spots={TILES} />
      <PinPicture width={SPLASH_PIN_WIDTH} />
      {/* No words on screen, as in the mockup: the bar carries the line for screen readers. */}
      <View
        accessible
        role="progressbar"
        accessibilityLabel={t('mobile.splash.loading')}
        accessibilityState={{ busy: true }}
        style={[styles.bar, { bottom: insets.bottom + tokens.space[6] }]}
      >
        <BusyBar width={width * BAR_SHARE} still={still} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { backgroundColor: tokens.color.blue, alignItems: 'center', justifyContent: 'center' },
  scene: { position: 'absolute', left: 0 },
  bar: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
})
