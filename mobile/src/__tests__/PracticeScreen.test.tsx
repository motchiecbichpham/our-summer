import { fireEvent, screen, within } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { StyleSheet, Text } from 'react-native'

import { aiSummary } from '../testing/aiSeed'
import { installFakeApi, json, student, type Routes } from '../testing/fakeApi'
import { miniVolcano, redCabbage } from '../testing/labFixtures'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'
import { tokens } from '../theme/tokens'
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
  '(tabs)/(learn,practice,life,machines,stars)/chemistry-lab/[slug]/index': () => <Text>Lab detail screen</Text>,
  '(tabs)/(learn,practice,life,machines,stars)/chemistry-lab/[slug]/practice': () => <Text>Lab practice screen</Text>,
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
  aiLesson: aiSummary('tool-or-friend', { status: 'finished' }),
  recallDue: true,
  status: 'finished',
  startedAt: '2026-12-01T09:00:00.000Z',
  lastOpenedAt: '2026-12-02T09:00:00.000Z',
  finishedAt: '2026-12-02T09:30:00.000Z',
}

const cabbage: PracticeItem = { ...volcano, experiment: redCabbage, status: 'finished', finishedAt: '2026-12-09T09:00:00.000Z' }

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
    const fetchMock = await open({ [LIST]: json(200, listOf([volcano, cabbage])) })

    expect(await screen.findByText('Mini volcano')).toBeTruthy()
    expect(screen.getByText('Red cabbage colour change')).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'All 2' })).toBeTruthy()
    expect(String(fetchMock.mock.calls.find(([u]) => String(u).includes('/api/practice'))?.[0])).toContain('lang=en')
  })

  it('shows each lab with its cover', async () => {
    await open({ [LIST]: json(200, listOf([volcano, cabbage])) })

    const cover = await screen.findByLabelText(miniVolcano.coverImage.alt)
    expect(JSON.stringify(cover.props.source)).toContain(miniVolcano.coverImage.url)
  })

  it('looks like the Chemistry Lab: its title, the count and the same cards', async () => {
    await open({ [LIST]: json(200, listOf([volcano, cabbage])) })
    await screen.findByText('Mini volcano')
    expect(screen.getByRole('heading', { name: 'My labs' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: '2 experiments' })).toBeTruthy()
    expect(screen.getByText('3 steps · 15 min')).toBeTruthy()
    expect(screen.queryByText('Beginner')).toBeNull()
  })

  it('says each item’s status in words, with an icon', async () => {
    await open({ [LIST]: json(200, listOf([volcano, cabbage])) })
    const doing = await screen.findByTestId('practice-status-in_progress')
    expect(within(doing).getByText('In progress')).toBeTruthy()
    expect(within(screen.getByTestId('practice-status-finished')).getByText('Finished')).toBeTruthy()
    expect(screen.getByRole('link', { name: /^Mini volcano, In progress/ })).toBeTruthy()
    expect(screen.getByRole('link', { name: /^Red cabbage colour change, Finished/ })).toBeTruthy()
  })

  it.each<[string, PracticeItem]>([
    ['started', volcano],
    ['finished', { ...volcano, status: 'finished', finishedAt: '2026-12-09T09:00:00.000Z' }],
  ])('opens the detail page of a %s lab, not the lab itself, from anywhere on its card', async (_status, item) => {
    await open({ [LIST]: json(200, listOf([item])) })
    await fireEvent.press(await screen.findByText('Mini volcano'))
    expect(await screen.findByText('Lab detail screen')).toBeTruthy()
    expect(screen).toHavePathname('/chemistry-lab/mini-volcano')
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
    await open({ [LIST]: json(200, listOf([volcano, cabbage])) })
    await screen.findByText('Mini volcano')

    await fireEvent.press(screen.getByRole('tab', { name: 'Finished 1' }))
    expect(screen.queryByText('Mini volcano')).toBeNull()
    expect(screen.getByText('Red cabbage colour change')).toBeTruthy()
    expect(screen).toHaveSearchParams({ status: 'finished' })
  })

  it('opens on the tab in the URL and says when it is empty', async () => {
    await open({ [LIST]: json(200, listOf([volcano])) }, '/practice?status=finished')
    expect(await screen.findByText('No finished missions yet. Keep going!')).toBeTruthy()
  })

  it('leaves AI lessons out of the cards and the counts', async () => {
    await open({ [LIST]: json(200, listOf([volcano, isItAi])) })
    expect(await screen.findByText('Mini volcano')).toBeTruthy()
    expect(screen.queryByText('Tool or friend?')).toBeNull()
    for (const name of ['All 1', 'In progress 1', 'Finished 0']) expect(screen.getByRole('tab', { name })).toBeTruthy()
  })

  it('offers the Chemistry Lab to a student who has only started AI lessons', async () => {
    await open({ [LIST]: json(200, listOf([isItAi])) })
    expect(await screen.findByText('No missions yet')).toBeTruthy()
  })
})
