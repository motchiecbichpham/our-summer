import { Redirect, useLocalSearchParams, useRouter, type Href } from 'expo-router'
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native'

import { OfflineState } from '../auth/OfflineState'
import { SessionPending } from '../auth/SessionPending'
import { useSession } from '../auth/useSession'
import { FloatingTiles } from '../components/brand/FloatingTiles'
import { PinPicture, pinWidthToFit } from '../components/brand/PinPicture'
import { SceneHero } from '../components/brand/SceneHero'
import { SceneSheet } from '../components/brand/SceneSheet'
import { type TileSpot } from '../components/brand/sceneArt'
import { Button, TextLink } from '../components/ui'
import { useI18n } from '../i18n/useI18n'
import { LEARN_PATH } from '../navigation/paths'
import { ACCOUNT_DELETED_NOTICE } from '../shared'
import { fontFamily } from '../theme/fonts'
import { tokens } from '../theme/tokens'

// Start (docs/specs/home-onboarding.md, "Signed-out: welcome view"): visitors get Pin in the meadow, then the welcome
// and the account actions on a sheet (docs/specs/mobile-splash-login-home.md, "Welcome"); a signed-in student goes
// straight to the Learn tab.

/** The scene's share of the screen height, and its least height on a short screen. */
const HERO_SHARE = 0.52
const MIN_HERO_HEIGHT = 300
const WELCOME_PIN_WIDTH = 190
/** Room the hero keeps free above and below Pin (the status bar, the sheet's edge). */
const PIN_ROOM = 90

const WELCOME_TILES: readonly TileSpot[] = [
  { kind: 'flask', x: 0.18, y: 0.3, size: 64, tilt: -10 },
  { kind: 'atom', x: 0.84, y: 0.26, size: 56, tilt: 8 },
  { kind: 'bolt', x: 0.14, y: 0.78, size: 52, tilt: -6 },
  { kind: 'magnet', x: 0.87, y: 0.76, size: 52, tilt: 10 },
]

const SIGN_UP_PATH = `/sign-in?mode=sign-up&next=${encodeURIComponent(LEARN_PATH)}`
const SIGN_IN_PATH = `/sign-in?next=${encodeURIComponent(LEARN_PATH)}`

export default function StartScreen() {
  const session = useSession()
  if (session.status === 'loading') return <SessionPending />
  if (session.status === 'offline') return <OfflineState />
  if (session.status === 'signed-in') return <Redirect href={LEARN_PATH as Href} />
  return <Welcome />
}

function Welcome() {
  const { t } = useI18n()
  const router = useRouter()
  const { height } = useWindowDimensions()
  // After deleting the account, Profile lands here with the notice (docs/specs/profile.md, "Delete my account").
  const { notice } = useLocalSearchParams<{ notice?: string }>()
  const heroHeight = Math.max(MIN_HERO_HEIGHT, height * HERO_SHARE)
  const pinWidth = pinWidthToFit(WELCOME_PIN_WIDTH, heroHeight - PIN_ROOM)

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <SceneHero scene="meadow" height={heroHeight}>
          <FloatingTiles spots={WELCOME_TILES} />
          <View style={styles.pin}>
            <PinPicture width={pinWidth} />
          </View>
        </SceneHero>
        <SceneSheet>
          {notice === ACCOUNT_DELETED_NOTICE ? (
            <Text role="status" accessibilityLiveRegion="polite" style={styles.notice}>
              {t('profile.deleted')}
            </Text>
          ) : null}
          <Text role="heading" style={styles.title}>
            {t('start.welcomeTitle')}
          </Text>
          <Text style={styles.body}>{t('start.welcomeBody')}</Text>
          <Button label={t('start.createAccount')} onPress={() => router.push(SIGN_UP_PATH as Href)} style={styles.create} />
          <TextLink role="link" label={t('mobile.start.haveAccount')} onPress={() => router.push(SIGN_IN_PATH as Href)} style={styles.signIn} />
        </SceneSheet>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.sheet },
  content: { flexGrow: 1 },
  // Pin stands on the hills, above the sheet's rounded edge.
  pin: { position: 'absolute', left: 0, right: 0, bottom: tokens.radius.lg + tokens.space[3], alignItems: 'center' },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink, textAlign: 'center' },
  body: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'], textAlign: 'center' },
  create: { marginTop: tokens.space[4] },
  signIn: { alignSelf: 'center' },
  notice: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink, textAlign: 'center' },
})
