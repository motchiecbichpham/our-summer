import { render, screen, waitFor } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { AccessibilityInfo } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import config, { SPLASH_BACKGROUND, SPLASH_PIN_WIDTH } from '../../../app.config'
import { SessionProvider } from '../../auth/SessionProvider'
import { TOKEN_KEY } from '../../auth/tokenStore'
import { I18nProvider } from '../../i18n/I18nProvider'
import { tokens } from '../../theme/tokens'
import { LaunchSplash } from './LaunchSplash'
import { SPLASH_PIN_WIDTH as IN_APP_PIN_WIDTH } from './splashArt'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const store = SecureStore as unknown as { __reset: () => void }
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

// A phone's frame: expo-router gives the app this provider at its root.
const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } }

const mount = () =>
  render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <I18nProvider>
        <SessionProvider>
          <LaunchSplash />
        </SessionProvider>
      </I18nProvider>
    </SafeAreaProvider>,
  )

beforeEach(() => {
  store.__reset()
  process.env.EXPO_PUBLIC_API_URL = 'http://api.test:3001'
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
})

afterEach(() => jest.restoreAllMocks())

describe('native and in-app splash (FR-2)', () => {
  it('share the sky colour behind Pin and Pin’s width', () => {
    expect(SPLASH_BACKGROUND).toBe(tokens.color.blue)
    expect(SPLASH_PIN_WIDTH).toBe(IN_APP_PIN_WIDTH)
    const splash = config.plugins?.find((plugin) => Array.isArray(plugin) && plugin[0] === 'expo-splash-screen')
    expect(splash).toEqual(['expo-splash-screen', { backgroundColor: tokens.color.blue, image: './assets/images/pin@3x.png', imageWidth: 200 }])
  })
})

describe('LaunchSplash', () => {
  it('shows Pin in its meadow, with the busy bar named for screen readers, until the session is known, then fades (AC-1)', async () => {
    let answer: (response: Response) => void = () => undefined
    await SecureStore.setItemAsync(TOKEN_KEY, 'tok')
    global.fetch = jest.fn(() => new Promise<Response>((resolve) => (answer = resolve))) as unknown as typeof fetch
    await mount()

    expect(screen.getByRole('progressbar', { name: 'Getting your lab ready…' })).toBeTruthy()
    expect(screen.queryByText('Getting your lab ready…')).toBeNull() // no words on screen, as in the mockup
    expect(screen.getByTestId('pin-picture', { includeHiddenElements: true })).toBeTruthy()

    answer(json(401, { error: { code: 'unauthorized', message: 'No', details: [] } }))
    await waitFor(() => expect(screen.queryByTestId('launch-splash')).toBeNull())
  })

  it('goes at once, with no fade, when reduced motion is on (AC-8)', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
    const timing = jest.spyOn(require('react-native').Animated, 'timing')
    global.fetch = jest.fn() as unknown as typeof fetch
    await mount()
    await waitFor(() => expect(screen.queryByTestId('launch-splash')).toBeNull())
    expect(timing).not.toHaveBeenCalled()
  })
})
