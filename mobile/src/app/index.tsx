import { Redirect, useLocalSearchParams, useRouter, type Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import { OfflineState } from '../auth/OfflineState'
import { SessionPending } from '../auth/SessionPending'
import { useSession } from '../auth/useSession'
import { Button, Screen } from '../components/ui'
import { useI18n } from '../i18n/useI18n'
import { LEARN_PATH } from '../navigation/paths'
import { ACCOUNT_DELETED_NOTICE } from '../shared'
import { fontFamily } from '../theme/fonts'
import { tokens } from '../theme/tokens'

// Start (docs/specs/home-onboarding.md, "Signed-out: welcome view"): visitors get the welcome and the account
// buttons; a signed-in student goes straight to the Learn tab.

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
  // After deleting the account, Profile lands here with the notice (docs/specs/profile.md, "Delete my account").
  const { notice } = useLocalSearchParams<{ notice?: string }>()
  return (
    <Screen>
      {notice === ACCOUNT_DELETED_NOTICE ? (
        <Text role="status" accessibilityLiveRegion="polite" style={styles.notice}>
          {t('profile.deleted')}
        </Text>
      ) : null}
      <View style={styles.hero}>
        <Text role="heading" style={styles.title}>
          {t('start.welcomeTitle')}
        </Text>
        <Text style={styles.body}>{t('start.welcomeBody')}</Text>
      </View>
      <Button label={t('start.createAccount')} onPress={() => router.push(SIGN_UP_PATH as Href)} />
      <View style={styles.signIn}>
        <Text style={styles.body}>{t('start.haveAccount')}</Text>
        <Button label={t('start.signIn')} variant="ghost" onPress={() => router.push(SIGN_IN_PATH as Href)} />
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  hero: { gap: tokens.space[3], paddingTop: tokens.space[6] },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
  body: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  signIn: { gap: tokens.space[2] },
  notice: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
})
