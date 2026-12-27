// The shared header (ui/ScreenHeader): every page but Home has it, with the page's title in the centre. The tabs' own
// pages have no back button; every other page has one.
import { fireEvent, screen, waitFor, within } from 'expo-router/testing-library'

import { aiSession } from '../testing/aiSeed'
import { homeWith, installFakeApi, json, student, type Routes } from '../testing/fakeApi'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const open = async (path: string, routes: Routes = {}) => {
  await storeToken()
  installFakeApi({
    'GET /api/auth/me': json(200, { user: student() }),
    'GET /api/home': json(200, homeWith(null)),
    ...routes,
  })
  await openApp(path)
}
const header = async () => within(await screen.findByTestId('screen-header'))

beforeEach(() => resetSecureStore())

describe('screen headers', () => {
  it.each([
    ['/practice', 'Practice'],
    ['/achievements', 'Achievements'],
    ['/profile', 'Profile'],
  ])('%s, opened from the tab bar, has its title and no back button', async (path, title) => {
    await open(path)
    const bar = await header()
    expect(bar.getByRole('heading', { name: title })).toBeTruthy()
    expect(bar.queryByRole('link')).toBeNull()
  })

  it.each([
    ['/life-science', 'Life Science'],
    ['/chemistry-lab', 'Chemistry Lab'],
    ['/ai-basics', 'AI Basics'],
    ['/case-studies', 'Case Studies'],
    ['/device-hub', 'Device hub'],
  ])('%s has its title and goes back to the one Home', async (path, title) => {
    await open(path)
    const bar = await header()
    expect(bar.getByRole('heading', { name: title })).toBeTruthy()
    await fireEvent.press(bar.getByRole('link', { name: 'Back' }))
    await waitFor(() => expect(screen).toHavePathname('/learn'))
    expect(screen.getAllByText('Hi Mai!', { includeHiddenElements: true })).toHaveLength(1)
  })

  it('Home keeps its greeting, with no header', async () => {
    await open('/learn')
    expect(await screen.findByText('Hi Mai!')).toBeTruthy()
    expect(screen.queryByTestId('screen-header')).toBeNull()
  })

  it('an AI activity shows the lesson in the header, once, with a back button', async () => {
    const slug = 'is-it-ai'
    const session = aiSession(slug)
    await open(`/ai-basics/${slug}/play`, {
      [`POST /api/ai-practice/${slug}/start`]: json(200, { status: 'in_progress', startedAt: '2026-12-09T10:00:00.000Z', lastOpenedAt: '2026-12-09T10:00:00.000Z', finishedAt: null }),
      [`GET /api/ai-practice/${slug}/session`]: json(200, session),
    })
    const bar = await header()
    expect(await bar.findByRole('heading', { name: session.lesson.title })).toBeTruthy()
    expect(screen.getAllByRole('link', { name: 'Back' })).toHaveLength(1)
  })

  it('a lab that fails to load still has a way back', async () => {
    await open('/chemistry-lab/mini-volcano/practice')
    await screen.findByRole('button', { name: 'Try again' })
    const bar = await header()
    await fireEvent.press(bar.getByRole('link', { name: 'Back' }))
    await waitFor(() => expect(screen).toHavePathname('/learn'))
  })
})
