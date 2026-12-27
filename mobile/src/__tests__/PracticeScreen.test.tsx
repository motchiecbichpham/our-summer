import { fireEvent, screen } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { StyleSheet, Text } from 'react-native'

import { aiSummary } from '../testing/aiSeed'
import { installFakeApi, json, student, type Routes } from '../testing/fakeApi'
import { miniVolcano } from '../testing/labFixtures'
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
  '(tabs)/(learn,practice,stars)/ai-basics/[slug]/index': () => <Text>Lesson screen</Text>,
  '(tabs)/(learn,practice,stars)/ai-basics/[slug]/play': () => <Text>Play screen</Text>,
  '(tabs)/(learn,practice,stars)/chemistry-lab/[slug]/index': () => <Text>Lab detail screen</Text>,
  '(tabs)/(learn,practice,stars)/chemistry-lab/[slug]/practice': () => <Text>Lab practice screen</Text>,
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

    expect(await screen.findByText('Mini volcano')).toBeTruthy()
    expect(screen.getByText('Is it AI or not?')).toBeTruthy()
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

  it('shows only the filter and the items: no greeting, footer, buttons, dates or recall tags', async () => {
    await open({ [LIST]: json(200, listOf([volcano, isItAi])) })
    await screen.findByText('Mini volcano')

    for (const text of [/Welcome back/, /Pick up a mission/, /Looking for a new mission/, /^Opened/, /^Finished Dec/, 'Remember it?', 'Continue', 'Try it again']) {
      expect(screen.queryByText(text)).toBeNull()
    }
  })

  it('describes each item under its title', async () => {
    await open({ [LIST]: json(200, listOf([volcano, isItAi])) })
    expect(await screen.findByText(miniVolcano.shortDescription)).toBeTruthy()
    expect(screen.getByText(aiSummary('is-it-ai').summary)).toBeTruthy()
  })

  it('marks progress on the cover: an amber hourglass while doing, a green check when done', async () => {
    await open({ [LIST]: json(200, listOf([volcano, isItAi])) })
    const doing = await screen.findByTestId('practice-status-in_progress', { includeHiddenElements: true })
    const done = screen.getByTestId('practice-status-finished', { includeHiddenElements: true })
    expect(StyleSheet.flatten(doing.props.style)).toMatchObject({ position: 'absolute', backgroundColor: tokens.color.amber })
    expect(StyleSheet.flatten(done.props.style)).toMatchObject({ position: 'absolute', backgroundColor: tokens.color.green })
    // The icon has no text: the card says the status.
    expect(screen.getByRole('link', { name: /^Mini volcano, In progress/ })).toBeTruthy()
    expect(screen.getByRole('link', { name: /^Is it AI or not\?, Finished/ })).toBeTruthy()
  })

  it.each<[string, PracticeItem]>([
    ['started', volcano],
    ['finished', { ...volcano, status: 'finished', finishedAt: '2026-12-09T09:00:00.000Z' }],
  ])('opens the detail page of a %s lab, not the lab itself, from anywhere on its card', async (_status, item) => {
    await open({ [LIST]: json(200, listOf([item])) })
    await fireEvent.press(await screen.findByText(miniVolcano.shortDescription))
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

  it.each<[string, PracticeItem]>([
    ['started', { ...isItAi, status: 'in_progress', finishedAt: null }],
    ['finished', isItAi],
  ])('opens the lesson page of a %s AI lesson, not its activity', async (_status, item) => {
    await open({ [LIST]: json(200, listOf([item])) })
    await fireEvent.press(await screen.findByRole('link', { name: /^Is it AI or not/ }))
    expect(await screen.findByText('Lesson screen')).toBeTruthy()
    expect(screen).toHavePathname('/ai-basics/is-it-ai')
  })
})
