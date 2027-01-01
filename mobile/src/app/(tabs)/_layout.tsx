import { Tabs } from 'expo-router/js-tabs'

import { RequireSession } from '../../auth/RequireSession'
import { TabBar } from '../../components/layout/TabBar'
import { useI18n } from '../../i18n/useI18n'
import { TABS } from '../../navigation/tabs'

// The tabs (src/navigation/tabs.ts). Every tab needs a session; detail screens push onto the current tab's stack.
export default function TabsLayout() {
  const { t } = useI18n()
  return (
    <RequireSession>
      <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
        {TABS.map(({ route, labelKey }) => (
          <Tabs.Screen key={route} name={route} options={{ title: t(labelKey) }} />
        ))}
      </Tabs>
    </RequireSession>
  )
}
