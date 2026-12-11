// First, before any screen formats a date (Hermes may lack Intl.RelativeTimeFormat).
import '../polyfills/intl'

import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect, type ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

import { SessionProvider } from '../auth/SessionProvider'
import { useSession } from '../auth/useSession'
import { I18nProvider } from '../i18n/I18nProvider'
import { useAppFonts } from '../theme/fonts'

void SplashScreen.preventAutoHideAsync()

/** The signed-in user's preferred language wins over the stored and device language. */
function SessionLanguage({ children }: { children: ReactNode }) {
  const session = useSession()
  const userLang = session.status === 'signed-in' ? session.user.preferredLang : null
  return <I18nProvider userLang={userLang}>{children}</I18nProvider>
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useAppFonts()
  const ready = fontsLoaded || fontError !== null

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync()
  }, [ready])

  if (!ready) return null
  return (
    <GestureHandlerRootView style={styles.root}>
      <SessionProvider>
        <SessionLanguage>
          <Stack screenOptions={{ headerShown: false }} />
        </SessionLanguage>
      </SessionProvider>
    </GestureHandlerRootView>
  )
}

// Gestures (the AI Basics Sort board's drag) need the root view around the whole app.
const styles = StyleSheet.create({ root: { flex: 1 } })
