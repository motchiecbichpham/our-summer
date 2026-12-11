import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'

import { installFakeApi, json, student, type Routes } from '../testing/fakeApi'
import {
  elephantToothpaste,
  experimentList,
  materialOptions,
  miniVolcano,
  rainbowMilkSummary,
  redCabbage,
  volcanoDetail,
} from '../testing/labFixtures'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const LIST = 'GET /api/experiments'
const MATERIALS = 'GET /api/materials'
const DETAIL = 'GET /api/experiments/mini-volcano'
const SERVER_ERROR = json(500, { error: { code: 'internal', message: 'boom', details: [] } })
const ALL = [miniVolcano, redCabbage, elephantToothpaste, rainbowMilkSummary]

const open = async (url: string, routes: Routes, stubs = {}) => {
  await storeToken()
  const fetchMock = installFakeApi({
    'GET /api/auth/me': json(200, { user: student() }),
    [MATERIALS]: json(200, { items: materialOptions }),
    ...routes,
  })
  await openApp(url, stubs)
  return fetchMock
}

const urlsOf = (fetchMock: jest.Mock, path: string) =>
  fetchMock.mock.calls.map(([url]) => String(url)).filter((url) => url.includes(path))

beforeEach(async () => {
  resetSecureStore()
  await AsyncStorage.clear()
})

describe('Chemistry lab list', () => {
  it('renders the API items', async () => {
    const fetchMock = await open('/chemistry-lab', { [LIST]: json(200, experimentList(ALL)) })

    expect(await screen.findByText('Mini volcano')).toBeTruthy()
    expect(screen.getByText('Red cabbage colour change')).toBeTruthy()
    expect(screen.getByText('Elephant toothpaste')).toBeTruthy()
    expect(screen.getByText('Rainbow milk')).toBeTruthy()
    expect(screen.getByText('4 experiments')).toBeTruthy()
    expect(screen.getByText('Acids & bases')).toBeTruthy()
    expect(screen.getByText('3 steps · 15 min')).toBeTruthy()
    expect(screen.getByLabelText(miniVolcano.coverImage.alt)).toBeTruthy()
    expect(screen.getAllByText(/Baking soda/).length).toBeGreaterThan(0)
    const url = urlsOf(fetchMock, '/api/experiments')[0]
    expect(url).toContain('page=1')
    expect(url).toContain('pageSize=12')
    expect(url).toContain('lang=en')
    expect(url).not.toContain('q=')
  })

  it('shows the empty state when the list is empty', async () => {
    await open('/chemistry-lab', { [LIST]: json(200, experimentList([], 1, 0, 0)) })
    expect(await screen.findByText('No experiments yet. Check back soon.')).toBeTruthy()
  })

  it('shows the error state with retry when the request fails', async () => {
    let failing = true
    await open('/chemistry-lab', { [LIST]: () => (failing ? SERVER_ERROR : json(200, experimentList([miniVolcano]))) })
    expect(await screen.findByText("We couldn't load the experiments.")).toBeTruthy()

    failing = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Mini volcano')).toBeTruthy()
  })

  it('searches after a pause in typing and says when nothing matches', async () => {
    let q = ''
    await open('/chemistry-lab', {
      [LIST]: () => {
        const last = urlsOf(global.fetch as jest.Mock, '/api/experiments').at(-1) ?? ''
        q = new URL(last).searchParams.get('q') ?? ''
        return json(200, q ? experimentList([], 1, 0, 0) : experimentList(ALL))
      },
    })
    await screen.findByText('Mini volcano')
    await fireEvent.press(screen.getByRole('button', { name: /^Filters/ }))

    await fireEvent.changeText(screen.getByLabelText('Search experiments'), 'zzz')

    expect(await screen.findByText('No experiments match your search.')).toBeTruthy()
    expect(q).toBe('zzz')
  })

  it('clears the search and filters from the no-matches state', async () => {
    await open('/chemistry-lab', {
      [LIST]: () => {
        const url = new URL(urlsOf(global.fetch as jest.Mock, '/api/experiments').at(-1) ?? '')
        const filtered = url.searchParams.has('q') || url.searchParams.has('difficulty')
        return json(200, filtered ? experimentList([], 1, 0, 0) : experimentList(ALL))
      },
    })
    await screen.findByText('Mini volcano')
    await fireEvent.press(screen.getByRole('button', { name: /^Filters/ }))
    await fireEvent.press(screen.getByRole('button', { name: 'Advanced' }))
    await fireEvent.changeText(screen.getByLabelText('Search experiments'), 'zzz')
    await screen.findByText('No experiments match your search.')

    await fireEvent.press(screen.getByRole('button', { name: 'Clear search and filters' }))

    expect(await screen.findByText('Mini volcano')).toBeTruthy()
    expect(screen.getByLabelText('Search experiments').props.value).toBe('')
    expect(screen.getByRole('button', { name: 'Advanced' })).not.toBeSelected()
  })

  it('shows no clear button when the list is empty without a search or filters', async () => {
    await open('/chemistry-lab', { [LIST]: json(200, experimentList([], 1, 0, 0)) })
    await screen.findByText('No experiments yet. Check back soon.')
    expect(screen.queryByRole('button', { name: 'Clear search and filters' })).toBeNull()
  })

  it('filters by difficulty and by material, and starts again from page 1', async () => {
    const fetchMock = await open('/chemistry-lab', { [LIST]: json(200, experimentList(ALL)) })
    await screen.findByText('Mini volcano')
    await fireEvent.press(screen.getByRole('button', { name: /^Filters/ }))

    await fireEvent.press(screen.getByRole('button', { name: 'Intermediate' }))
    await waitFor(() => expect(urlsOf(fetchMock, '/api/experiments').at(-1)).toContain('difficulty=2'))
    await fireEvent.press(screen.getByRole('button', { name: 'Vinegar' }))

    await waitFor(() => {
      const last = urlsOf(fetchMock, '/api/experiments').at(-1) ?? ''
      expect(last).toContain('material=vinegar')
      expect(last).toContain('difficulty=2')
      expect(last).toContain('page=1')
    })
  })

  it('still lists experiments when the materials fail to load', async () => {
    await open('/chemistry-lab', { [LIST]: json(200, experimentList(ALL)), [MATERIALS]: SERVER_ERROR })
    expect(await screen.findByText('Mini volcano')).toBeTruthy()
    await fireEvent.press(screen.getByRole('button', { name: /^Filters/ }))
    expect(screen.queryByRole('button', { name: 'Vinegar' })).toBeNull()
  })

  it('says the app is unreachable when offline', async () => {
    await open('/chemistry-lab', { [LIST]: 'offline' })
    expect(await screen.findByText("Can't reach Our Summer. Check your connection and try again.")).toBeTruthy()
  })

  it('fetches the next page once when Show more is pressed twice in the same tick', async () => {
    let calls = 0
    const fetchMock = await open('/chemistry-lab', {
      [LIST]: () => {
        calls += 1
        return calls === 1
          ? json(200, experimentList([miniVolcano, redCabbage], 1, 2, 3))
          : json(200, experimentList([elephantToothpaste], 2, 2, 3))
      },
    })
    await screen.findByText('Mini volcano')
    const button = screen.getByRole('button', { name: 'Show more' })

    await act(async () => {
      fireEvent.press(button)
      fireEvent.press(button)
    })

    expect(await screen.findByText('Elephant toothpaste')).toBeTruthy()
    expect(screen.getAllByText('Elephant toothpaste')).toHaveLength(1)
    expect(urlsOf(fetchMock, '/api/experiments').filter((url) => url.includes('page=2'))).toHaveLength(1)
    expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull()
  })

  it('opens an experiment from its card', async () => {
    await open('/chemistry-lab', {
      [LIST]: json(200, experimentList([miniVolcano])),
      [DETAIL]: json(200, volcanoDetail()),
    })
    await fireEvent.press(await screen.findByRole('link', { name: /Mini volcano/ }))

    expect(await screen.findByRole('heading', { name: 'Mini volcano' })).toBeTruthy()
    expect(screen).toHavePathname('/chemistry-lab/mini-volcano')
  })
})
