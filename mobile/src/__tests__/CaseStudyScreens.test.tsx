import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library'
import { router } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'

import { installFakeApi, json, student, type Routes } from '../testing/fakeApi'
import { caseList, deviceOptions, hanoiDetail, hanoiStudyRoom } from '../testing/caseFixtures'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))
// The real expo-image draws through a native view; this stand-in keeps its props so the test can read the source.
jest.mock('expo-image', () => {
  const { View } = require('react-native')
  return { Image: (props: Record<string, unknown>) => <View testID="expo-image" {...props} /> }
})

const LIST = 'GET /api/case-studies'
const DEVICES = 'GET /api/devices'
const DETAIL = 'GET /api/case-studies/hanoi-study-room'
const SERVER_ERROR = json(500, { error: { code: 'internal', message: 'boom', details: [] } })

const open = async (url: string, routes: Routes, stubs = {}) => {
  await storeToken()
  const fetchMock = installFakeApi({
    'GET /api/auth/me': json(200, { user: student() }),
    [DEVICES]: json(200, { items: deviceOptions }),
    ...routes,
  })
  await openApp(url, stubs)
  return fetchMock
}

const urlsOf = (fetchMock: jest.Mock, path: string) =>
  fetchMock.mock.calls.map(([url]) => String(url)).filter((url) => url.includes(path))

/** Unfolds a filter's options. */
const openFilter = (name: string) => fireEvent.press(screen.getByRole('button', { name }))

beforeEach(async () => {
  resetSecureStore()
  await AsyncStorage.clear()
})

describe('Case study list', () => {
  it('renders the API items', async () => {
    const fetchMock = await open('/case-studies', { [LIST]: json(200, caseList([hanoiStudyRoom])) })

    expect(await screen.findByText('Fresh air for exam summer')).toBeTruthy()
    expect(screen.getByText('1 case study')).toBeTruthy()
    expect(screen.getByText('Hanoi, Vietnam · 45 min')).toBeTruthy()
    expect(screen.getByText('Smart home')).toBeTruthy()
    expect(screen.getByText(/Minh studies for the grade 10 exam/)).toBeTruthy()
    expect(screen.getByText('Kit: CircuitMess Butter Bot')).toBeTruthy()
    expect(screen.getByText('● Gas sensor')).toBeTruthy()
    expect(screen.getByText('+4 more')).toBeTruthy()
    expect(screen.getByLabelText(hanoiStudyRoom.coverImage.alt)).toBeTruthy()
    const url = urlsOf(fetchMock, '/api/case-studies')[0]
    expect(url).toContain('page=1')
    expect(url).toContain('pageSize=12')
    expect(url).toContain('lang=en')
    expect(url).not.toContain('q=')
  })

  it('shows the empty state when the list is empty', async () => {
    await open('/case-studies', { [LIST]: json(200, caseList([], 1, 0, 0)) })
    expect(await screen.findByText('No case studies yet. Check back soon.')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Clear search and filters' })).toBeNull()
  })

  it('shows the error state with retry when the request fails', async () => {
    let failing = true
    await open('/case-studies', { [LIST]: () => (failing ? SERVER_ERROR : json(200, caseList([hanoiStudyRoom]))) })
    expect(await screen.findByText("We couldn't load the case studies.")).toBeTruthy()

    failing = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Fresh air for exam summer')).toBeTruthy()
  })

  it('says the app is unreachable when offline', async () => {
    await open('/case-studies', { [LIST]: 'offline' })
    expect(await screen.findByText("Can't reach Our Summer. Check your connection and try again.")).toBeTruthy()
  })

  it('searches, filters by device and clears the search and filters', async () => {
    const fetchMock = await open('/case-studies', {
      [LIST]: () => {
        const url = new URL(urlsOf(global.fetch as jest.Mock, '/api/case-studies').at(-1) ?? '')
        const filtered = url.searchParams.has('q') || url.searchParams.has('device')
        return json(200, filtered ? caseList([], 1, 0, 0) : caseList([hanoiStudyRoom]))
      },
    })
    await screen.findByText('Fresh air for exam summer')
    await openFilter('Device')
    await fireEvent.press(screen.getByRole('button', { name: 'Gas sensor' }))
    await fireEvent.changeText(screen.getByLabelText('Search case studies'), 'zzz')
    expect(await screen.findByText('No case studies match your search.')).toBeTruthy()
    await waitFor(() => {
      const last = urlsOf(fetchMock, '/api/case-studies').at(-1) ?? ''
      expect(last).toContain('device=gas-sensor')
      expect(last).toContain('q=zzz')
    })

    await fireEvent.press(screen.getByRole('button', { name: 'Clear search and filters' }))

    expect(await screen.findByText('Fresh air for exam summer')).toBeTruthy()
    expect(screen.getByLabelText('Search case studies').props.value).toBe('')
    expect(screen.getByRole('button', { name: 'Gas sensor' })).not.toBeSelected()
  })

  it('filters by age group and difficulty, and starts again from page 1', async () => {
    const fetchMock = await open('/case-studies', { [LIST]: json(200, caseList([hanoiStudyRoom])) })
    await screen.findByText('Fresh air for exam summer')
    await openFilter('Age group')
    await fireEvent.press(screen.getByRole('button', { name: 'Secondary' }))
    await openFilter('Difficulty')
    await fireEvent.press(screen.getByRole('button', { name: 'Beginner' }))

    await waitFor(() => {
      const last = urlsOf(fetchMock, '/api/case-studies').at(-1) ?? ''
      expect(last).toContain('age=secondary')
      expect(last).toContain('difficulty=1')
      expect(last).toContain('page=1')
    })
  })

  it('still lists case studies when the devices fail to load', async () => {
    await open('/case-studies', { [LIST]: json(200, caseList([hanoiStudyRoom])), [DEVICES]: SERVER_ERROR })
    expect(await screen.findByText('Fresh air for exam summer')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Difficulty' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Device' })).toBeNull()
  })

  it('shows Show more when there is another page', async () => {
    await open('/case-studies', { [LIST]: json(200, caseList([hanoiStudyRoom], 1, 2, 13)) })
    await screen.findByText('Fresh air for exam summer')
    expect(screen.getByRole('button', { name: 'Show more' })).toBeTruthy()
  })

  it('opens a case from its card', async () => {
    await open('/case-studies', { [LIST]: json(200, caseList([hanoiStudyRoom])), [DETAIL]: json(200, hanoiDetail()) })
    await fireEvent.press(await screen.findByRole('link', { name: /Fresh air for exam summer/ }))

    expect(await screen.findByRole('heading', { name: 'Fresh air for exam summer' })).toBeTruthy()
    expect(screen).toHavePathname('/case-studies/hanoi-study-room')
  })
})

describe('Case study detail', () => {
  it('shows the story in the web order, with the devices and their front view', async () => {
    const fetchMock = await open('/case-studies/hanoi-study-room', { [DETAIL]: json(200, hanoiDetail()) })

    expect(await screen.findByRole('heading', { name: 'Fresh air for exam summer' })).toBeTruthy()
    expect(screen.getByText('Hanoi, Vietnam · 45 min · Secondary · Beginner')).toBeTruthy()
    expect(screen.getByText('Kit: CircuitMess Butter Bot')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'The place' })).toBeTruthy()
    expect(screen.getByText(/It is June in Hanoi/)).toBeTruthy()
    expect(screen.getByText(/Minh is 14/)).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'The people' })).toBeTruthy()
    expect(screen.getByText('Mrs. Lan')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'The problem' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Why it matters' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Real world' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Meet the devices' })).toBeTruthy()
    expect(screen.getByText('Gas sensor')).toBeTruthy()
    expect(screen.getByText('Glows green, orange or red so Minh can see the air quality at a glance.')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Your mission' })).toBeTruthy()
    expect(screen.getByText(/Make the robot glow and speak/)).toBeTruthy()
    const views = screen.getAllByTestId('expo-image', { includeHiddenElements: true }).map((v) => v.props.source.uri)
    expect(views).toContain('http://api.test:3001/api/device-hub/gas-sensor/images/front-right')
    expect(urlsOf(fetchMock, '/api/case-studies/hanoi-study-room')[0]).toContain('lang=en')
  })

  it('has no practice button while the case practice board is not in the app', async () => {
    await open('/case-studies/hanoi-study-room', { [DETAIL]: json(200, hanoiDetail()) })
    await screen.findByRole('heading', { name: 'Fresh air for exam summer' })
    expect(screen.queryByRole('button', { name: /mission →|Practice again|Continue the mission/ })).toBeNull()
  })

  it('hides Real world when the case has no note', async () => {
    const detail = hanoiDetail()
    await open('/case-studies/hanoi-study-room', {
      [DETAIL]: json(200, { ...detail, story: { ...detail.story, realWorldNote: null } }),
    })
    await screen.findByRole('heading', { name: 'Fresh air for exam summer' })
    expect(screen.queryByRole('heading', { name: 'Real world' })).toBeNull()
  })

  it('says when the case is not found', async () => {
    await open('/case-studies/nope', { 'GET /api/case-studies/nope': json(404, { error: { code: 'not_found', message: 'x', details: [] } }) })
    expect(await screen.findByText("We couldn't find this case study.")).toBeTruthy()
  })

  it('shows the error state with retry when the request fails', async () => {
    let failing = true
    await open('/case-studies/hanoi-study-room', { [DETAIL]: () => (failing ? SERVER_ERROR : json(200, hanoiDetail())) })
    expect(await screen.findByText("We couldn't load this case study.")).toBeTruthy()

    failing = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: 'Fresh air for exam summer' })).toBeTruthy()
  })

  it('goes back to the list', async () => {
    await open('/case-studies', {
      [DETAIL]: json(200, hanoiDetail()),
      [LIST]: json(200, caseList([hanoiStudyRoom])),
    })
    await act(async () => router.push('/case-studies/hanoi-study-room'))
    await fireEvent.press(await screen.findByRole('link', { name: 'Back' }))
    expect(await screen.findByText('1 case study')).toBeTruthy()
  })
})
