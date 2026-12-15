import { fireEvent, screen } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Text } from 'react-native'

import { aiSummary } from '../testing/aiSeed'
import { installFakeApi, json, student, type Routes } from '../testing/fakeApi'
import { miniVolcano } from '../testing/labFixtures'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'
import { type PracticeItem, type PracticeList } from '../shared'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))
jest.mock('expo-image', () => {
  const { View } = jest.requireActual('react-native')
  const { createElement } = jest.requireActual('react')
  return { Image: (props: object) => createElement(View, { ...props, testID: 'expo-image' }) }
})

const LIST = 'GET /api/practice'
const SERVER_ERROR = json(500, { error: { code: 'internal', message: 'boom', details: [] } })
const STUBS = {
  '(tabs)/(learn)/ai-basics/[slug]/play': () => <Text>Play screen</Text>,
  '(tabs)/(learn)/chemistry-lab/[slug]/practice': () => <Text>Lab practice screen</Text>,
}

const volcano: PracticeItem = {
  type: 'experiment',
  experiment: miniVolcano,
  recallDue: false,
  status: 'in_progress',
  startedAt: '2026-12-08T09:00:00.000Z',
  lastOpenedAt: '2026-12-09T08:00:00.000Z',
  finishedAt: null,
}
const isItAi: PracticeItem = {
  type: 'ai_lesson',
  aiLesson: aiSummary('is-it-ai', { status: 'finished' }),
  recallDue: true,
  status: 'finished',
  startedAt: '2026-12-01T09:00:00.000Z',
  lastOpenedAt: '2026-12-02T09:00:00.000Z',
  finishedAt: '2026-12-02T09:30:00.000Z',
}

const listOf = (items: PracticeItem[]): PracticeList => ({
  items,
  counts: {
    all: items.length,
    inProgress: items.filter((i) => i.status === 'in_progress').length,
    finished: items.filter((i) => i.status === 'finished').length,
  },
})

const open = async (routes: Routes, url = '/practice') => {
  await storeToken()
  const fetchMock = installFakeApi({ 'GET /api/auth/me': json(200, { user: student() }), ...routes })
  await openApp(url, STUBS)
  return fetchMock
}

beforeEach(async () => {
  resetSecureStore()
  await AsyncStorage.clear()
})

describe('Practice list', () => {
  it('renders the API items', async () => {
    const fetchMock = await open({ [LIST]: json(200, listOf([volcano, isItAi])) })

    expect(await screen.findByText('Welcome back, Mai')).toBeTruthy()
    expect(screen.getByText('Mini volcano')).toBeTruthy()
    expect(screen.getByText('Is it AI or not?')).toBeTruthy()
    expect(screen.getByText('Finished Dec 2, 2026')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Continue → Mini volcano' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Try it again Is it AI or not?' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Remember it? Is it AI or not?' })).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'All 2' })).toBeTruthy()
    expect(String(fetchMock.mock.calls.find(([u]) => String(u).includes('/api/practice'))?.[0])).toContain('lang=en')
  })

  it('shows each experiment with its cover, and each AI lesson with its number and mode, as on the web', async () => {
    await open({ [LIST]: json(200, listOf([volcano, isItAi])) })

    const cover = await screen.findByLabelText(miniVolcano.coverImage.alt)
    expect(JSON.stringify(cover.props.source)).toContain(miniVolcano.coverImage.url)
    const aiCover = screen.getByTestId('practice-ai-cover', { includeHiddenElements: true })
    expect(aiCover).toBeTruthy()
    expect(screen.getByText(String(isItAi.type === 'ai_lesson' ? isItAi.aiLesson.number : ''), { includeHiddenElements: true })).toBeTruthy()
  })

  it('shows the empty state when the list is empty', async () => {
    await open({ [LIST]: json(200, listOf([])) })

    expect(await screen.findByText('No missions yet')).toBeTruthy()
    expect(screen.queryByRole('tab', { name: /All/ })).toBeNull()
    expect(screen.getByRole('button', { name: 'Open the Chemistry Lab →' })).toBeTruthy()
  })

  it('shows the error state with retry when the request fails', async () => {
    let fail = true
    await open({ [LIST]: () => (fail ? SERVER_ERROR : json(200, listOf([volcano]))) })

    expect(await screen.findByText("We couldn't load your missions.")).toBeTruthy()
    fail = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Mini volcano')).toBeTruthy()
  })

  it('shows the offline message when the server cannot be reached', async () => {
    await open({ [LIST]: 'offline' })
    expect(await screen.findByText("Can't reach Our Summer. Check your connection and try again.")).toBeTruthy()
  })

  it('filters by tab and keeps the tab in the URL', async () => {
    await open({ [LIST]: json(200, listOf([volcano, isItAi])) })
    await screen.findByText('Mini volcano')

    await fireEvent.press(screen.getByRole('tab', { name: 'Finished 1' }))
    expect(screen.queryByText('Mini volcano')).toBeNull()
    expect(screen.getByText('Is it AI or not?')).toBeTruthy()
    expect(screen).toHaveSearchParams({ status: 'finished' })
  })

  it('opens on the tab in the URL and says when it is empty', async () => {
    await open({ [LIST]: json(200, listOf([volcano])) }, '/practice?status=finished')
    expect(await screen.findByText('No finished missions yet. Keep going!')).toBeTruthy()
  })

  it('Try it again opens the AI activity on Start again', async () => {
    await open({ [LIST]: json(200, listOf([isItAi])) })
    await fireEvent.press(await screen.findByRole('button', { name: 'Try it again Is it AI or not?' }))
    expect(await screen.findByText('Play screen')).toBeTruthy()
    expect(screen).toHavePathname('/ai-basics/is-it-ai/play')
    expect(screen).toHaveSearchParams({ slug: 'is-it-ai', again: '1' })
  })
})
