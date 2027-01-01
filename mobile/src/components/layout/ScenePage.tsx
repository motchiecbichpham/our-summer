import { useState, type ReactNode } from 'react'
import { ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useI18n } from '../../i18n/useI18n'
import { useGoBack } from '../../navigation/useGoBack'
import { tokens } from '../../theme/tokens'
import { SceneImage } from '../brand/SceneImage'
import { type SceneName } from '../brand/sceneArt'
import { IconButton } from '../ui'

/**
 * How the content meets the scene. `page`: a rounded sheet in the page's colour (lists, details). `panel`: a white
 * sheet (welcome, sign-in, a question). `open`: no sheet, the first card lies over the scene (Home, Toy box).
 */
export type PageBody = 'page' | 'panel' | 'open'

/** How far the content climbs over the scene. */
const OVERLAP: Record<PageBody, number> = { page: 28, panel: 32, open: 48 }
const SCROLL_EVENT_MS = 32

export type ScenePageProps = {
  scene: SceneName
  /** The scene's height below the status bar; it grows if its content needs more. */
  heroHeight: number
  /** Laid over the scene, above where the content begins. */
  hero?: ReactNode
  body?: PageBody
  /** Shows the round back button. Back is always the previous screen; this is only where it goes when there is none. */
  backFallback?: string
  /** Instead of the back button: a round ✕ that leaves an activity. */
  close?: { label: string; onPress: () => void }
  /** A bar kept at the bottom (StartBar). */
  footer?: ReactNode
  children: ReactNode
  testID?: string
}

/** The app's page shape: a scene under the status bar, then the content over its lower edge, scrolling together. */
export function ScenePage({ scene, heroHeight, hero, body = 'page', backFallback, close, footer, children, testID }: ScenePageProps) {
  const insets = useSafeAreaInsets()
  const [pastHero, setPastHero] = useState(false)
  const overlap = OVERLAP[body]
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => setPastHero(event.nativeEvent.contentOffset.y > heroHeight - overlap)
  return (
    <View style={[styles.screen, body === 'panel' ? styles.white : null]} testID={testID}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets bounces={false} onScroll={onScroll} scrollEventThrottle={SCROLL_EVENT_MS}>
        <View testID="scene-hero" style={[styles.hero, { minHeight: heroHeight + insets.top, paddingTop: insets.top, paddingBottom: overlap }]}>
          <SceneImage scene={scene} />
          {backFallback !== undefined ? <BackButton fallback={backFallback} /> : null}
          {close ? <IconButton raised icon="remove" role="link" accessibilityLabel={close.label} onPress={close.onPress} style={styles.back} /> : null}
          {hero}
        </View>
        <View style={[styles.body, styles[body], { marginTop: -overlap }, body === 'panel' ? { paddingBottom: insets.bottom + tokens.space[6] } : null]}>{children}</View>
      </ScrollView>
      {footer}
      {/* Once the scene has scrolled away, the content must not run under the clock. */}
      {pastHero ? <View aria-hidden style={[styles.statusBar, { height: insets.top }]} /> : null}
    </View>
  )
}

/** The round back button at the top left of a scene. */
function BackButton({ fallback }: { fallback: string }) {
  const { t } = useI18n()
  const goBack = useGoBack(fallback)
  return <IconButton raised icon="back" role="link" accessibilityLabel={t('mobile.back')} onPress={goBack} testID="page-back" style={styles.back} />
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.bg },
  white: { backgroundColor: tokens.color.surface },
  content: { flexGrow: 1 },
  hero: { backgroundColor: tokens.color.sky, overflow: 'hidden' },
  back: { marginTop: tokens.space[2], marginLeft: tokens.space[5], zIndex: 1 },
  body: { flexGrow: 1, gap: 18, paddingHorizontal: tokens.space[5], paddingBottom: tokens.space[6] },
  page: { paddingTop: tokens.space[6], borderTopLeftRadius: tokens.radius.sheet, borderTopRightRadius: tokens.radius.sheet, backgroundColor: tokens.color.bg },
  panel: { paddingTop: tokens.space[6], paddingHorizontal: tokens.space[6], borderTopLeftRadius: tokens.radius.panel, borderTopRightRadius: tokens.radius.panel, backgroundColor: tokens.color.surface },
  open: {},
  statusBar: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: tokens.color.bg },
})
