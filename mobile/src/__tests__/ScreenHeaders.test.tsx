// Every page's title and way back: over a scene (layout/ScenePage) or in a bar (ui/ScreenHeader). The tabs' own pages
// have no back button; every other page has one.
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
    'GET /api/profile': json(200, { profile: { ...student(), createdAt: '2026-12-01T10:00:00.000Z' } }),
    ...routes,
  })
  await openApp(path)
}
const header = async () => within(await screen.findByTestId('screen-header'))

beforeEach(() => resetSecureStore())

describe('screen headers', () => {
  it.each([
    ['/practice', 'My labs'],
    ['/achievements', 'Your toy box'],
    ['/profile', 'Mai'],
    ['/life-science', 'Life Science'],
    ['/ai-basics', 'How machines learn'],
  ])('%s, a tab’s own page, has its title over its scene and no back button', async (path, title) => {
    await open(path)
    expect(await screen.findByRole('heading', { name: title })).toBeTruthy()
    expect(screen.getByTestId('scene-hero')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Back' })).toBeNull()
  })

  it.each([
    ['/chemistry-lab', 'Chemistry Lab'],
    ['/case-studies', 'Case Studies'],
    ['/device-hub', 'Device hub'],
  ])('%s has its title and goes back to the one Home', async (path, title) => {
    await open(path)
    expect(await screen.findByRole('heading', { name: title })).toBeTruthy()
    await fireEvent.press(screen.getByRole('link', { name: 'Back' }))
    await waitFor(() => expect(screen).toHavePathname('/learn'))
    expect(screen.getAllByText('Hi Mai!', { includeHiddenElements: true })).toHaveLength(1)
  })

  it('Home keeps its greeting, with no header', async () => {
    await open('/learn')
    expect(await screen.findByText('Hi Mai!')).toBeTruthy()
    expect(screen.queryByTestId('screen-header')).toBeNull()
  })

  it('an AI activity shows its lesson, one way back and no tab bar', async () => {
    const slug = 'tool-or-friend'
    const session = aiSession(slug)
    await open(`/ai-basics/${slug}/play`, {
      [`POST /api/ai-practice/${slug}/start`]: json(200, { status: 'in_progress', startedAt: '2026-12-09T10:00:00.000Z', lastOpenedAt: '2026-12-09T10:00:00.000Z', finishedAt: null }),
      [`GET /api/ai-practice/${slug}/session`]: json(200, session),
    })
    expect(await screen.findByRole('heading', { name: session.lesson.title })).toBeTruthy()
    expect(screen.getAllByRole('link', { name: 'Back' })).toHaveLength(1)
    expect(screen.queryByRole('tab')).toBeNull()
  })

  it('a lab that fails to load still has a way back', async () => {
    await open('/chemistry-lab/mini-volcano/practice')
    await screen.findByRole('button', { name: 'Try again' })
    const bar = await header()
    await fireEvent.press(bar.getByRole('link', { name: 'Back' }))
    await waitFor(() => expect(screen).toHavePathname('/learn'))
  })
})
