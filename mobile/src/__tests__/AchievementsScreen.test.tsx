// The weekly progress page (docs/specs/mobile-achievements.md, T-6 and T-7).
import { act, fireEvent, screen, waitFor, within } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { router, type Href } from 'expo-router'

import { installFakeApi, json, student, type Routes } from '../testing/fakeApi'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'
import { starSummary, weekOf } from '../testing/starFixtures'
import { type StarSummary, type WeeklyStars } from '../shared'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const STARS = 'GET /api/stars'
const WEEKLY = 'GET /api/stars/weekly'
const SERVER_ERROR = json(500, { error: { code: 'internal', message: 'boom', details: [] } })
const EMPTY = weekOf('2026-12-21')
const EMPTY_LAST = weekOf('2026-12-14')
const BUSY = weekOf('2026-12-21', [60, 0, 32, 42, 0, 1], { starsEarned: 150, missionsFinished: 2 })
const LAST = weekOf('2026-12-14', [5, 25], { starsEarned: 50, missionsFinished: 1 })

const weeks = (thisWeek: WeeklyStars, last: WeeklyStars) => (url: string) =>
  json(200, { data: url.includes('week=last') ? last : thisWeek })
const serve = (stars: StarSummary, thisWeek = EMPTY, last = EMPTY_LAST): Routes => ({
  [STARS]: json(200, stars),
  [WEEKLY]: weeks(thisWeek, last),
})

const open = async (routes: Routes) => {
  await storeToken()
  const fetchMock = installFakeApi({ 'GET /api/auth/me': json(200, { user: student() }), ...routes })
  await openApp('/achievements')
  return fetchMock
}
const day = (name: RegExp) => screen.getByRole('button', { name })
const bubble = () => screen.getByTestId('day-bubble')
const overview = () => within(screen.getByTestId('weekly-overview'))
const chooseLastWeek = async () => {
  await fireEvent.press(screen.getByRole('button', { name: 'Week shown: This week' }))
  await fireEvent.press(screen.getByRole('radio', { name: 'Last week' }))
}

beforeEach(async () => {
  // Only the date is fixed (a Thursday): the router and the requests keep real timers.
  jest.useFakeTimers({
    now: new Date(2026, 11, 24, 12),
    doNotFake: ['hrtime', 'nextTick', 'performance', 'queueMicrotask', 'requestAnimationFrame', 'cancelAnimationFrame', 'requestIdleCallback', 'cancelIdleCallback', 'setImmediate', 'clearImmediate', 'setInterval', 'clearInterval', 'setTimeout', 'clearTimeout'],
  })
  resetSecureStore()
  await AsyncStorage.clear()
})
afterEach(() => {
  jest.useRealTimers()
})

describe('Achievements', () => {
  it('AC-1: shows the week’s study time, stars and finished missions', async () => {
    const fetchMock = await open(serve(starSummary(150, 2), BUSY))
    expect(await screen.findByText('Weekly overview')).toBeTruthy()
    for (const figure of ['135', '150', '2']) expect(overview().getByText(figure)).toBeTruthy()
    expect(overview().getByText('missions')).toBeTruthy()
    const asked = fetchMock.mock.calls.map(([url]) => String(url)).filter((url) => url.includes('/weekly'))
    expect(asked).toHaveLength(2)
    for (const url of asked) expect(new URL(url).searchParams.get('tz')).toBe(Intl.DateTimeFormat().resolvedOptions().timeZone)
  })

  it('AC-2: "Last week" changes the card and the chart, with its busiest day highlighted', async () => {
    await open(serve(starSummary(150, 2), BUSY, LAST))
    await screen.findByText('Weekly overview')
    await chooseLastWeek()
    for (const figure of ['30', '50', '1']) expect(overview().getByText(figure)).toBeTruthy()
    expect(overview().getByText('mission')).toBeTruthy()
    expect(overview().queryByText('135')).toBeNull()
    expect(day(/^Tuesday, 25 minutes$/).props.accessibilityState).toMatchObject({ selected: true })
    expect(within(bubble()).getByText('25 min')).toBeTruthy()
    // The banner is about this week, whichever week is shown.
    expect(screen.getByText('Keep it up!')).toBeTruthy()
  })

  it('AC-3: today is highlighted, and tapping a day moves the bubble', async () => {
    await open(serve(starSummary(150, 2), BUSY))
    await screen.findByText('Weekly overview')
    expect(within(bubble()).getByText('42 min')).toBeTruthy()
    await fireEvent.press(day(/^Monday, 60 minutes$/))
    expect(within(bubble()).getByText('60 min')).toBeTruthy()
    await fireEvent.press(day(/^Thursday, 42 minutes$/))
    expect(within(bubble()).getByText('42 min')).toBeTruthy()
    expect(day(/^Saturday, 1 minute$/)).toBeTruthy()
  })

  it('AC-5: the next badge comes first, and "See all" or a badge opens Badges', async () => {
    await open(serve(starSummary(150, 2), BUSY))
    expect(await screen.findByText('Level 2 · 150 stars')).toBeTruthy()
    const tiles = within(screen.getByTestId('badge-row')).getAllByRole('link')
    expect(tiles.map((tile) => String(tile.props.accessibilityLabel)).slice(0, 4)).toEqual([
      'Rubber Duck Captain: 150 of 250 stars',
      'Spinning Top, Awake',
      'Wind-up Mouse, Awake',
      'Paper Plane Pilot: 150 of 400 stars',
    ])
    expect(tiles).toHaveLength(8)
    expect(within(tiles[0]!).getByText('100 to go')).toBeTruthy()

    await fireEvent.press(screen.getByRole('link', { name: 'See all' }))
    await waitFor(() => expect(screen).toHavePathname('/badges'))
    await fireEvent.press(await screen.findByRole('link', { name: 'Back' }))
    await waitFor(() => expect(screen).toHavePathname('/achievements'))
    await fireEvent.press(screen.getByRole('link', { name: 'Spinning Top, Awake' }))
    await waitFor(() => expect(screen).toHavePathname('/badges'))
  })

  it('AC-6: studied this week', async () => {
    await open(serve(starSummary(150, 2), BUSY))
    expect(await screen.findByText('Keep it up!')).toBeTruthy()
    expect(screen.getByText('100 stars to wake Rubber Duck Captain.')).toBeTruthy()
  })

  it('AC-6: nothing yet this week', async () => {
    await open(serve(starSummary(150, 2), EMPTY, LAST))
    expect(await screen.findByText('Ready when you are')).toBeTruthy()
    expect(screen.getByText('100 stars to wake Rubber Duck Captain.')).toBeTruthy()
    expect(screen.getByText('No study time this week yet.')).toBeTruthy()
    expect(within(bubble()).getByText('0 min')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Open the Chemistry Lab →' })).toBeNull()
  })

  it('AC-6: a new student gets a way to start', async () => {
    await open(serve(starSummary(0, 1)))
    expect(await screen.findByText('100 stars to wake Spinning Top.')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Open the Chemistry Lab →' })).toBeTruthy()
  })

  it('AC-6: level 8', async () => {
    await open(serve(starSummary(1700, 8), BUSY))
    expect(await screen.findByText('The whole toy box is awake!')).toBeTruthy()
    expect(screen.queryByText('Keep it up!')).toBeNull()
  })

  it.each([[STARS], [WEEKLY]])('AC-7: when %s fails, "Try again" loads the page', async (failing) => {
    let fail = true
    const ok = serve(starSummary(150, 2), BUSY)
    const answer = ok[failing]!
    await open({ ...ok, [failing]: (url) => (fail ? SERVER_ERROR : typeof answer === 'function' ? answer(url) : answer) })
    expect(await screen.findByText("We couldn't load your progress.")).toBeTruthy()
    expect(screen.queryByText('Weekly overview')).toBeNull()
    fail = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Weekly overview')).toBeTruthy()
  })

  it('offline has its own message', async () => {
    await open({ [STARS]: 'offline', [WEEKLY]: 'offline' })
    expect(await screen.findByText(/^Can't reach Our Summer/)).toBeTruthy()
  })

  it('AC-10: coming back to the page shows the new figures', async () => {
    let current = EMPTY
    await open({ ...serve(starSummary(150, 2)), [WEEKLY]: (url) => weeks(current, EMPTY_LAST)(url), 'GET /api/home': SERVER_ERROR })
    await screen.findByText('Ready when you are')
    await act(async () => router.navigate('/badges' as Href))
    await waitFor(() => expect(screen).toHavePathname('/badges'))
    current = BUSY
    await act(async () => router.back())
    expect(await screen.findByText('Keep it up!')).toBeTruthy()
    expect(overview().getByText('135')).toBeTruthy()
  })
})
