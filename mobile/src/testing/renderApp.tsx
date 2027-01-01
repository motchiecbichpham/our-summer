// Renders the real app routes (Start, the tabs, Home) in Expo Router's in-memory router, inside the session and
// i18n providers, so screen tests navigate as the app does. Sign-in is a stub: it has its own test.
import { renderRouter } from 'expo-router/testing-library'
import * as SecureStore from 'expo-secure-store'
import { type ReactNode } from 'react'
import { Text } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

import StartScreen from '../app/index'
import TabsLayout from '../app/(tabs)/_layout'
import AchievementsScreen from '../app/(tabs)/(stars)/achievements'
import WeekScreen from '../app/(tabs)/(stars)/week'
import * as stackLayout from '../app/(tabs)/(learn,practice,life,machines,stars)/_layout'
import HomeScreen from '../app/(tabs)/(learn)/learn'
import AiBasicsScreen from '../app/(tabs)/(machines)/ai-basics/index'
import AiLessonScreen from '../app/(tabs)/(learn,practice,life,machines,stars)/ai-basics/[slug]/index'
import AiPlayScreen from '../app/(tabs)/(learn,practice,life,machines,stars)/ai-basics/[slug]/play'
import AiPracticeScreen from '../app/(tabs)/(learn,practice,life,machines,stars)/ai-basics/[slug]/practice'
import AiMixScreen from '../app/(tabs)/(learn,practice,life,machines,stars)/ai-basics/mix/[level]'
import CaseStudyListScreen from '../app/(tabs)/(learn,practice,life,machines,stars)/case-studies/index'
import CaseStudyScreen from '../app/(tabs)/(learn,practice,life,machines,stars)/case-studies/[slug]'
import DeviceHubScreen from '../app/(tabs)/(learn,practice,life,machines,stars)/device-hub/index'
import HubDeviceScreen from '../app/(tabs)/(learn,practice,life,machines,stars)/device-hub/[slug]'
import ChemistryLabListScreen from '../app/(tabs)/(learn,practice,life,machines,stars)/chemistry-lab/index'
import ExperimentScreen from '../app/(tabs)/(learn,practice,life,machines,stars)/chemistry-lab/[slug]/index'
import LabPracticeScreen from '../app/(tabs)/(learn,practice,life,machines,stars)/chemistry-lab/[slug]/practice'
import LifeScienceListScreen from '../app/(tabs)/(life)/life-science/index'
import LifeScienceCourseScreen from '../app/(tabs)/(learn,practice,life,machines,stars)/life-science/[slug]'
import LifeExercisesScreen from '../app/(tabs)/(life)/life-science/exercises/index'
import LifeExerciseScreen from '../app/(tabs)/(learn,practice,life,machines,stars)/life-science/exercises/[slug]'
import PracticeScreen from '../app/(tabs)/(practice)/practice'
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
  // The whole module, so the router sees its unstable_settings (a tab's first page under deep links).
  '(tabs)/(learn,practice,life,machines,stars)/_layout': stackLayout,
  '(tabs)/(learn)/learn': HomeScreen,
  '(tabs)/(learn,practice,life,machines,stars)/case-studies/index': CaseStudyListScreen,
  '(tabs)/(learn,practice,life,machines,stars)/case-studies/[slug]': CaseStudyScreen,
  '(tabs)/(learn,practice,life,machines,stars)/device-hub/index': DeviceHubScreen,
  '(tabs)/(learn,practice,life,machines,stars)/device-hub/[slug]': HubDeviceScreen,
  '(tabs)/(learn,practice,life,machines,stars)/chemistry-lab/index': ChemistryLabListScreen,
  '(tabs)/(learn,practice,life,machines,stars)/chemistry-lab/[slug]/index': ExperimentScreen,
  '(tabs)/(learn,practice,life,machines,stars)/chemistry-lab/[slug]/practice': LabPracticeScreen,
  '(tabs)/(machines)/ai-basics/index': AiBasicsScreen,
  '(tabs)/(learn,practice,life,machines,stars)/ai-basics/[slug]/index': AiLessonScreen,
  '(tabs)/(learn,practice,life,machines,stars)/ai-basics/[slug]/play': AiPlayScreen,
  '(tabs)/(learn,practice,life,machines,stars)/ai-basics/[slug]/practice': AiPracticeScreen,
  '(tabs)/(learn,practice,life,machines,stars)/ai-basics/mix/[level]': AiMixScreen,
  '(tabs)/(life)/life-science/index': LifeScienceListScreen,
  '(tabs)/(learn,practice,life,machines,stars)/life-science/[slug]': LifeScienceCourseScreen,
  '(tabs)/(life)/life-science/exercises/index': LifeExercisesScreen,
  '(tabs)/(learn,practice,life,machines,stars)/life-science/exercises/[slug]': LifeExerciseScreen,
  '(tabs)/(practice)/practice': PracticeScreen,
  '(tabs)/(stars)/achievements': AchievementsScreen,
  '(tabs)/(stars)/week': WeekScreen,
  '(tabs)/profile/index': ProfileScreen,
  '+not-found': NotFoundScreen,
}

type RouteComponents = Record<string, () => ReactNode>

/** `stubs` adds routes the screen under test links to (`'(tabs)/(machines)/ai-basics/index': () => <Text>…</Text>`). */
export const openApp = (initialUrl: string, stubs: RouteComponents = {}) =>
  renderRouter({ ...ROUTES, ...stubs }, { initialUrl, wrapper: Providers })

/** Stores a session token, as after signing in on an earlier launch. */
export const storeToken = () => SecureStore.setItemAsync(TOKEN_KEY, 'tok')

export const resetSecureStore = () => (SecureStore as unknown as { __reset: () => void }).__reset()
