import { Tabs } from 'expo-router/js-tabs'

import { RequireSession } from '../../auth/RequireSession'
import { TabIcon, type TabName } from '../../components/ui/TabIcon'
import { useI18n } from '../../i18n/useI18n'
import { tabBarStyle } from '../../theme/tabBar'
import { tokens } from '../../theme/tokens'

const icon =
  (tab: TabName) =>
  ({ focused }: { focused: boolean }) => <TabIcon tab={tab} focused={focused} />

// The four tabs (docs/specs/mobile-app.md, section 4). Every tab needs a session; detail screens push onto a tab's stack.
// Icons only: each title stays as the tab's accessibility label.
export default function TabsLayout() {
  const { t } = useI18n()
  return (
    <RequireSession>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
          tabBarActiveBackgroundColor: tokens.color.green,
          tabBarStyle,
        }}
      >
        <Tabs.Screen name="(learn)" options={{ title: t('mobile.tab.learn'), tabBarIcon: icon('learn') }} />
        <Tabs.Screen name="practice/index" options={{ title: t('nav.practice'), tabBarIcon: icon('practice') }} />
        <Tabs.Screen name="achievements/index" options={{ title: t('nav.achievements'), tabBarIcon: icon('achievements') }} />
        <Tabs.Screen name="profile/index" options={{ title: t('mobile.tab.profile'), tabBarIcon: icon('profile') }} />
      </Tabs>
    </RequireSession>
  )
}
