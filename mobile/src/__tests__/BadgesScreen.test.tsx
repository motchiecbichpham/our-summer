import { fireEvent, screen, waitFor } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Text } from 'react-native'

import { installFakeApi, json, student, type Routes } from '../testing/fakeApi'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'
import { starSummary, weekOf } from '../testing/starFixtures'
import { type StarAward } from '../shared'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const STARS = 'GET /api/stars'
const SERVER_ERROR = json(500, { error: { code: 'internal', message: 'boom', details: [] } })
const STUBS = { '(tabs)/(learn,practice,stars)/chemistry-lab/[slug]/index': () => <Text>Experiment screen</Text> }

const volcanoFirst: StarAward = {
  kind: 'first',
  stars: 100,
  contentKind: 'experiment',
  contentSlug: 'mini-volcano',
  contentTitle: 'Mini volcano',
  awardedAt: '2026-12-08T10:00:00.000Z',
}
const removedClean: StarAward = { ...volcanoFirst, kind: 'clean', stars: 50, contentSlug: 'gone', contentTitle: null }

const open = async (routes: Routes, user = student()) => {
  await storeToken()
  const fetchMock = installFakeApi({ 'GET /api/auth/me': json(200, { user }), ...routes })
  await openApp('/badges', STUBS)
  return fetchMock
}

beforeEach(async () => {
  resetSecureStore()
  await AsyncStorage.clear()
})

describe('Badges', () => {
  it('renders the API items: the level, the 8 toys, the rules and the recent stars', async () => {
    const fetchMock = await open({ [STARS]: json(200, starSummary(150, 2, [volcanoFirst, removedClean])) })

    expect(await screen.findByText('Level 2 · Spinning Top')).toBeTruthy()
    expect(screen.getByText('★ 150 Summer Stars')).toBeTruthy()
    expect(screen.getByText('50 / 150 to Rubber Duck Captain')).toBeTruthy()
    expect(screen.getAllByText('100 stars to go')).toHaveLength(2)
    for (const name of ['Wind-up Mouse', 'Spinning Top', 'Rocket Astronaut']) expect(screen.getByRole('button', { name: new RegExp(name) })).toBeTruthy()
    expect(screen.getAllByLabelText('Awake')).toHaveLength(2)
    expect(screen.getAllByLabelText('Rubber Duck Captain: 150 of 250 stars')).toHaveLength(2)
    expect(screen.getByText('★100')).toBeTruthy()
    expect(screen.getByText('Finish a lab')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Mini volcano' })).toBeTruthy()
    expect(screen.getByText('A lab that was removed')).toBeTruthy()
    expect(String(fetchMock.mock.calls.find(([u]) => String(u).includes('/api/stars'))?.[0])).toContain('lang=en')
  })

  it('shows the empty state when the list is empty', async () => {
    await open({ [STARS]: json(200, starSummary(0, 1)) })
    expect(await screen.findByText('Finish your first lab to wake the Spinning Top.')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Open the Chemistry Lab →' })).toBeTruthy()
  })

  it('shows the error state with retry when the request fails', async () => {
    let fail = true
    await open({ [STARS]: () => (fail ? SERVER_ERROR : json(200, starSummary(0, 1))) })
    expect(await screen.findByText("We couldn't load your toy box.")).toBeTruthy()
    fail = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Level 1 · Wind-up Mouse')).toBeTruthy()
  })

  it('pressing a toy shows what it needs; pressing again hides it', async () => {
    await open({ [STARS]: json(200, starSummary(150, 2)) })
    const toy = await screen.findByRole('button', { name: /Tin Robot/ })
    await fireEvent.press(toy)
    expect(screen.getByText('600 stars needed')).toBeTruthy()
    expect(screen.getByText('Gears turning, circuits humming.')).toBeTruthy()
    await fireEvent.press(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByText('600 stars needed')).toBeNull()
  })

  it('shows the top level as the whole toy box awake', async () => {
    await open({ [STARS]: json(200, starSummary(1700, 8)) })
    expect(await screen.findByText('The whole toy box is awake!')).toBeTruthy()
  })

  it('a recent award opens its lab', async () => {
    await open({ [STARS]: json(200, starSummary(100, 2, [volcanoFirst])) })
    await fireEvent.press(await screen.findByRole('link', { name: 'Mini volcano' }))
    expect(await screen.findByText('Experiment screen')).toBeTruthy()
  })

  it('has its title, and Back opens Achievements when nothing is behind it', async () => {
    await open({ [STARS]: json(200, starSummary(150, 2)), 'GET /api/stars/weekly': json(200, { data: weekOf('2026-12-21') }) })
    expect(await screen.findByRole('heading', { name: 'Badges' })).toBeTruthy()
    await fireEvent.press(screen.getByRole('link', { name: 'Back' }))
    await waitFor(() => expect(screen).toHavePathname('/achievements'))
  })
})
