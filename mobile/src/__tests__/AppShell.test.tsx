import { fireEvent, screen, waitFor, within } from 'expo-router/testing-library'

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
    expect(screen.getByRole('tab', { name: 'Home' })).toBeSelected()
  })

  it('the tab bar has the 6 tabs in order, each with its icon, and shows only the current one’s name', async () => {
    await signedIn()
    await openApp('/')
    expect(await screen.findByText('Hi Mai!')).toBeTruthy()

    const tabs = screen.getAllByRole('tab')
    expect(tabs.map((tab) => tab.props.accessibilityLabel)).toEqual(['Home', 'My labs', 'Life', 'AI', 'Toy box', 'Me'])
    for (const tab of tabs) {
      expect(within(tab).getByTestId(/^tab-icon-/, { includeHiddenElements: true })).toBeTruthy()
    }

    for (const [name, path] of [['My labs', '/practice'], ['Life', '/life-science'], ['AI', '/ai-basics'], ['Toy box', '/achievements'], ['Me', '/profile'], ['Home', '/learn']] as const) {
      await fireEvent.press(screen.getByRole('tab', { name }))
      await waitFor(() => expect(screen).toHavePathname(path))
      expect(screen.getByRole('tab', { name })).toBeSelected()
      const shown = screen.getAllByRole('tab').filter((tab) => within(tab).queryByText(/./))
      expect(shown.map((tab) => tab.props.accessibilityLabel)).toEqual([name])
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
