import { useEffect, useRef, useState } from 'react'
import { Animated, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useSession } from '../../auth/useSession'
import { useI18n } from '../../i18n/useI18n'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { PinPicture } from '../brand/PinPicture'
import { SceneImage } from '../brand/SceneImage'
import { useReducedMotion } from '../brand/useReducedMotion'
import { BusyBar } from './BusyBar'
import { SPLASH_PIN_WIDTH } from './splashArt'

/** How long the splash takes to fade once the session is known. */
export const SPLASH_FADE_MS = 200

/** The busy bar's share of the screen width. */
const BAR_SHARE = 0.76
/** Where the app's name sits, as a share of the screen's height. */
const NAME_TOP_SHARE = 0.17
const NAME_SIZE = 54

/**
 * The in-app splash (docs/specs/mobile-splash-login-home.md, "Splash"): it takes over from the native one with Pin in
 * the same place, draws the scene and the app's name around Pin and a busy bar at the bottom, and stays over the app until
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

/** What the splash draws: the scene, the name, Pin at the centre and the busy bar. `still` stops the bar. */
export function SplashScene({ still }: { still: boolean }) {
  const { t } = useI18n()
  const { width, height } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  return (
    <View style={[StyleSheet.absoluteFill, styles.screen]}>
      <SceneImage scene="splash" />
      <Text aria-hidden style={[styles.name, { top: height * NAME_TOP_SHARE }]}>
        {t('mobile.appName')}
      </Text>
      <PinPicture width={SPLASH_PIN_WIDTH} />
      <View
        accessible
        role="progressbar"
        accessibilityLabel={t('mobile.splash.loading')}
        accessibilityState={{ busy: true }}
        style={[styles.bar, { bottom: insets.bottom + tokens.space[7] }]}
      >
        <BusyBar width={width * BAR_SHARE} still={still} />
        <Text style={text.strong}>{t('mobile.splash.loading')}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { backgroundColor: tokens.color.sky, alignItems: 'center', justifyContent: 'center' },
  name: { ...text.display, position: 'absolute', left: 0, right: 0, fontSize: NAME_SIZE, lineHeight: NAME_SIZE * 1.2, textAlign: 'center' },
  bar: { position: 'absolute', left: 0, right: 0, alignItems: 'center', gap: tokens.space[2] },
})
