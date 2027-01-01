import { Redirect, useLocalSearchParams, useRouter, type Href } from 'expo-router'
import { StyleSheet, Text, useWindowDimensions } from 'react-native'

import { OfflineState } from '../auth/OfflineState'
import { SessionPending } from '../auth/SessionPending'
import { useSession } from '../auth/useSession'
import { PinHero } from '../components/brand/PinHero'
import { ScenePage } from '../components/layout'
import { Button } from '../components/ui'
import { useI18n } from '../i18n/useI18n'
import { LEARN_PATH } from '../navigation/paths'
import { ACCOUNT_DELETED_NOTICE } from '../shared'
import { text } from '../theme/text'

// Start (docs/specs/home-onboarding.md, "Signed-out: welcome view"): visitors get Pin in its scene, then the welcome
// and the account actions on a sheet (docs/specs/mobile-splash-login-home.md, "Welcome"); a signed-in student goes
// straight to the Learn tab.

const HERO_HEIGHT = 459
/** A short phone keeps the buttons on screen: the scene takes at most this share of it. */
const MAX_HERO_SHARE = 0.5
const PIN_WIDTH = 196
const PIN_SHARE = 0.43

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
  const heroHeight = Math.min(HERO_HEIGHT, height * MAX_HERO_SHARE)

  return (
    <ScenePage scene="welcome" heroHeight={heroHeight} body="panel" hero={<PinHero line={t('mobile.signin.bubbleUp')} pinWidth={Math.min(PIN_WIDTH, heroHeight * PIN_SHARE)} />}>
      {notice === ACCOUNT_DELETED_NOTICE ? (
        <Text role="status" accessibilityLiveRegion="polite" style={styles.notice}>
          {t('profile.deleted')}
        </Text>
      ) : null}
      <Text role="heading" style={styles.title}>
        {t('start.welcomeTitle')}
      </Text>
      <Text style={styles.body}>{t('start.welcomeBody')}</Text>
      <Button label={t('start.createAccount')} onPress={() => router.push(SIGN_UP_PATH as Href)} />
      <Button role="link" variant="secondary" label={t('mobile.start.haveAccount')} onPress={() => router.push(SIGN_IN_PATH as Href)} />
    </ScenePage>
  )
}

const styles = StyleSheet.create({
  title: { ...text.title, textAlign: 'center' },
  body: { ...text.body, textAlign: 'center' },
  notice: { ...text.strong, textAlign: 'center' },
})
