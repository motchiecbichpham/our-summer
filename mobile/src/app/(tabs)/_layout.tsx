import { Tabs } from 'expo-router/js-tabs'

import { RequireSession } from '../../auth/RequireSession'
import { useI18n } from '../../i18n/useI18n'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'

// The four tabs (docs/specs/mobile-app.md, section 4). Every tab needs a session; detail screens push onto a tab's stack.
export default function TabsLayout() {
  const { t } = useI18n()
  return (
    <RequireSession>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: tokens.color.ink,
          tabBarInactiveTintColor: tokens.color.muted,
          tabBarActiveBackgroundColor: tokens.color.green,
          tabBarStyle: { backgroundColor: tokens.color.sheet, borderTopColor: tokens.color.line },
          tabBarLabelStyle: { fontFamily: fontFamily.bold, fontSize: tokens.font.sm },
          // No icon set yet (docs/design-system.md, "Still to decide"): the tabs are labels only.
          tabBarIconStyle: { display: 'none' },
        }}
      >
        <Tabs.Screen name="(learn)" options={{ title: t('mobile.tab.learn') }} />
        <Tabs.Screen name="practice/index" options={{ title: t('nav.practice') }} />
        <Tabs.Screen name="achievements/index" options={{ title: t('nav.achievements') }} />
        <Tabs.Screen name="profile/index" options={{ title: t('mobile.tab.profile') }} />
      </Tabs>
    </RequireSession>
  )
}
