// Renders the real app routes (Start, the tabs, Home) in Expo Router's in-memory router, inside the session and
// i18n providers, so screen tests navigate as the app does. Sign-in is a stub: it has its own test.
import { renderRouter } from 'expo-router/testing-library'
import * as SecureStore from 'expo-secure-store'
import { type ReactNode } from 'react'
import { Text } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

import StartScreen from '../app/index'
import TabsLayout from '../app/(tabs)/_layout'
import AchievementsScreen from '../app/(tabs)/achievements/index'
import * as learnLayout from '../app/(tabs)/(learn)/_layout'
import HomeScreen from '../app/(tabs)/(learn)/learn'
import AiBasicsScreen from '../app/(tabs)/(learn)/ai-basics/index'
import AiLessonScreen from '../app/(tabs)/(learn)/ai-basics/[slug]/index'
import AiPlayScreen from '../app/(tabs)/(learn)/ai-basics/[slug]/play'
import CaseStudyListScreen from '../app/(tabs)/(learn)/case-studies/index'
import CaseStudyScreen from '../app/(tabs)/(learn)/case-studies/[slug]'
import DeviceHubScreen from '../app/(tabs)/(learn)/device-hub/index'
import HubDeviceScreen from '../app/(tabs)/(learn)/device-hub/[slug]'
import ChemistryLabListScreen from '../app/(tabs)/(learn)/chemistry-lab/index'
import ExperimentScreen from '../app/(tabs)/(learn)/chemistry-lab/[slug]/index'
import LabPracticeScreen from '../app/(tabs)/(learn)/chemistry-lab/[slug]/practice'
import LifeScienceListScreen from '../app/(tabs)/(learn)/life-science/index'
import LifeScienceCourseScreen from '../app/(tabs)/(learn)/life-science/[slug]'
import PracticeScreen from '../app/(tabs)/practice/index'
import ProfileScreen from '../app/(tabs)/profile/index'
import NotFoundScreen from '../app/+not-found'
import { SessionProvider } from '../auth/SessionProvider'
import { TOKEN_KEY } from '../auth/tokenStore'
import { I18nProvider } from '../i18n/I18nProvider'

const Providers = ({ children }: { children: ReactNode }) => (
  <GestureHandlerRootView>
    <SessionProvider>
      <I18nProvider>{children}</I18nProvider>
    </SessionProvider>
  </GestureHandlerRootView>
)

const ROUTES = {
  index: StartScreen,
  'sign-in': () => <Text>Sign-in screen</Text>,
  '(tabs)/_layout': TabsLayout,
  // The whole module, so the router sees its unstable_settings (Home under deep links).
  '(tabs)/(learn)/_layout': learnLayout,
  '(tabs)/(learn)/learn': HomeScreen,
  '(tabs)/(learn)/case-studies/index': CaseStudyListScreen,
  '(tabs)/(learn)/case-studies/[slug]': CaseStudyScreen,
  '(tabs)/(learn)/device-hub/index': DeviceHubScreen,
  '(tabs)/(learn)/device-hub/[slug]': HubDeviceScreen,
  '(tabs)/(learn)/chemistry-lab/index': ChemistryLabListScreen,
  '(tabs)/(learn)/chemistry-lab/[slug]/index': ExperimentScreen,
  '(tabs)/(learn)/chemistry-lab/[slug]/practice': LabPracticeScreen,
  '(tabs)/(learn)/ai-basics/index': AiBasicsScreen,
  '(tabs)/(learn)/ai-basics/[slug]/index': AiLessonScreen,
  '(tabs)/(learn)/ai-basics/[slug]/play': AiPlayScreen,
  '(tabs)/(learn)/life-science/index': LifeScienceListScreen,
  '(tabs)/(learn)/life-science/[slug]': LifeScienceCourseScreen,
  '(tabs)/practice/index': PracticeScreen,
  '(tabs)/achievements/index': AchievementsScreen,
  '(tabs)/profile/index': ProfileScreen,
  '+not-found': NotFoundScreen,
}

type RouteComponents = Record<string, () => ReactNode>

/** `stubs` adds routes the screen under test links to (`'(tabs)/(learn)/ai-basics/index': () => <Text>…</Text>`). */
export const openApp = (initialUrl: string, stubs: RouteComponents = {}) =>
  renderRouter({ ...ROUTES, ...stubs }, { initialUrl, wrapper: Providers })

/** Stores a session token, as after signing in on an earlier launch. */
export const storeToken = () => SecureStore.setItemAsync(TOKEN_KEY, 'tok')

export const resetSecureStore = () => (SecureStore as unknown as { __reset: () => void }).__reset()
