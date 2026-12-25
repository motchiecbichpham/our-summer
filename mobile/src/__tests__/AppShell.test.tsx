import { fireEvent, screen } from 'expo-router/testing-library'

import { homeWith, installFakeApi, json, rainbowMilk, student, type Routes } from '../testing/fakeApi'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const signedIn = async (routes: Routes = {}) => {
  await storeToken()
  return installFakeApi({
    'GET /api/auth/me': json(200, { user: student() }),
    'GET /api/home': json(200, homeWith(rainbowMilk())),
    ...routes,
  })
}

beforeEach(() => resetSecureStore())

describe('app shell', () => {
  it('signed-out users see Start, which links to sign-in; signed-in users land on Learn', async () => {
    installFakeApi({})
    await openApp('/')
    expect(await screen.findByText('Science you can touch, this summer.')).toBeTruthy()
    expect(screen).toHavePathname('/')
    await fireEvent.press(screen.getByRole('link', { name: 'I already have an account' }))
    expect(await screen.findByText('Sign-in screen')).toBeTruthy()
    expect(screen).toHaveSearchParams({ next: '/learn' })
    screen.unmount()

    await signedIn()
    await openApp('/')
    expect(await screen.findByText('Hi Mai!')).toBeTruthy()
    expect(screen).toHavePathname('/learn')
    expect(screen.getByLabelText(/^Learn/)).toBeTruthy()
    expect(screen.getByLabelText(/^Achievements/)).toBeTruthy()
  })

  it('the tab bar shows an icon per tab, named for screen readers, with no text labels', async () => {
    await signedIn()
    await openApp('/')
    expect(await screen.findByText('Hi Mai!')).toBeTruthy()

    for (const [tab, name] of [['learn', 'Learn'], ['practice', 'Practice'], ['achievements', 'Achievements'], ['profile', 'Profile']]) {
      expect(screen.getAllByTestId(`tab-icon-${tab}`, { includeHiddenElements: true }).length).toBeGreaterThan(0)
      expect(screen.getByLabelText(new RegExp(`^${name}`))).toBeTruthy()
      expect(screen.queryByText(name)).toBeNull()
    }
  })

  it('a protected route redirects to sign-in with next', async () => {
    installFakeApi({})
    await openApp('/practice')
    expect(await screen.findByText('Sign-in screen')).toBeTruthy()
    expect(screen).toHavePathname('/sign-in')
    expect(screen).toHaveSearchParams({ next: '/practice' })
  })

  it('offline: shows can’t-reach with a retry and never sends the student to sign-in', async () => {
    let online = false
    await signedIn({ 'GET /api/auth/me': () => (online ? json(200, { user: student() }) : 'offline') })
    await openApp('/learn')

    expect(await screen.findByText("Can't reach Our Summer. Check your connection and try again.")).toBeTruthy()
    expect(screen).toHavePathname('/learn')

    online = true
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Hi Mai!')).toBeTruthy()
  })
})
