import { act, fireEvent, screen, testRouter, waitFor } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Text } from 'react-native'

import { aiDetail, aiRecall, aiSummary, correctOptionOf, seedLesson, seedLessons } from '../testing/aiSeed'
import { installFakeApi, json, student, type Routes } from '../testing/fakeApi'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const LIST = 'GET /api/ai-lessons'
const DETAIL = 'GET /api/ai-lessons/data-is-food'
const PREDICTION = 'POST /api/ai-lessons/data-is-food/prediction'
const RECALL = 'POST /api/ai-lessons/data-is-food/recall'
const SERVER_ERROR = json(500, { error: { code: 'internal', message: 'boom', details: [] } })
const PLAY_STUB = { '(tabs)/(learn,practice,life,machines,stars)/ai-basics/[slug]/play': () => <Text>Play screen</Text> }

const open = async (url: string, routes: Routes) => {
  await storeToken()
  const fetchMock = installFakeApi({ 'GET /api/auth/me': json(200, { user: student() }), ...routes })
  await openApp(url, PLAY_STUB)
  return fetchMock
}

const allSummaries = () => seedLessons().map((l) => aiSummary(l.slug))

beforeEach(async () => {
  resetSecureStore()
  await AsyncStorage.clear()
})

describe('AI Basics list', () => {
  it('renders the API items', async () => {
    const lessons = allSummaries().map((l) => (l.number === 1 ? { ...l, status: 'finished' as const, recallDue: true } : l))
    const fetchMock = await open('/ai-basics', { [LIST]: json(200, { data: lessons }) })

    expect(await screen.findByText('Is it AI or not?')).toBeTruthy()
    for (const lesson of seedLessons()) expect(screen.getByText(lesson.title)).toBeTruthy()
    expect(screen.getByText('1 of 9 finished')).toBeTruthy()
    expect(screen.getAllByTestId('lesson-finished', { includeHiddenElements: true })).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Remember it?' })).toBeTruthy()
    expect(screen.getByText(`Lesson 4 · Train · ${seedLesson('data-is-food').minutes} min`)).toBeTruthy()
    expect(String(fetchMock.mock.calls.find(([u]) => String(u).includes('/api/ai-lessons'))?.[0])).toContain('lang=en')
  })

  it('shows the empty state when the list is empty', async () => {
    await open('/ai-basics', { [LIST]: json(200, { data: [] }) })
    expect(await screen.findByText('Coming soon')).toBeTruthy()
  })

  it('shows the error state with retry when the request fails', async () => {
    let fail = true
    await open('/ai-basics', { [LIST]: () => (fail ? SERVER_ERROR : json(200, { data: allSummaries() })) })

    expect(await screen.findByText("We couldn't load the lessons. Try again.")).toBeTruthy()
    fail = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Is it AI or not?')).toBeTruthy()
  })

  it('shows the offline message when the network is down', async () => {
    await open('/ai-basics', { [LIST]: 'offline' })
    expect(await screen.findByText("Can't reach Our Summer. Check your connection and try again.")).toBeTruthy()
  })

  it('asks for the lessons again when the list is shown again', async () => {
    let finished = false
    const fetchMock = await open('/ai-basics', {
      [LIST]: () => json(200, { data: allSummaries().map((l) => (finished && l.number === 4 ? { ...l, status: 'finished' as const } : l)) }),
      [DETAIL]: json(200, aiDetail('data-is-food')),
    })
    expect(await screen.findByText('0 of 9 finished')).toBeTruthy()

    await fireEvent.press(screen.getByRole('link', { name: 'Data is food for AI' }))
    await screen.findByRole('heading', { name: 'Data is food for AI' })
    finished = true
    // Back, as the system back button does: the list under the lesson is shown again, not mounted anew.
    await act(() => testRouter.back())

    expect(await screen.findByText('1 of 9 finished')).toBeTruthy()
    expect(fetchMock.mock.calls.filter(([u]) => String(u).includes('/api/ai-lessons?'))).toHaveLength(2)
  })

  it('opens a lesson from its card', async () => {
    await open('/ai-basics', { [LIST]: json(200, { data: allSummaries() }), [DETAIL]: json(200, aiDetail('data-is-food')) })
    await fireEvent.press(await screen.findByRole('link', { name: 'Data is food for AI' }))
    await waitFor(() => expect(screen).toHavePathname('/ai-basics/data-is-food'))
  })
})

describe('AI lesson', () => {
  const lesson = seedLesson('data-is-food')

  it('shows the hook, the meta line and the start button, with the big idea folded behind the guess', async () => {
    await open('/ai-basics/data-is-food', { [DETAIL]: json(200, aiDetail('data-is-food')) })

    expect(await screen.findByRole('heading', { name: lesson.title })).toBeTruthy()
    for (const fact of ['Lesson 4 of 9', 'Train', `${lesson.minutes} min`]) expect(screen.getByText(fact)).toBeTruthy()
    expect(screen.getByText('The puzzle')).toBeTruthy()
    expect(screen.getByText(lesson.hook)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Start the lesson →' })).toBeTruthy()
    expect(screen.getByText('The big idea')).toBeTruthy()
    expect(screen.queryByText(lesson.big_idea)).toBeNull()
    expect(screen.getByRole('link', { name: `Next: ${seedLesson('when-ai-gets-it-wrong').title} →` })).toBeTruthy()
  })

  it('locks in a guess, then opens the why and the big idea', async () => {
    const prediction = lesson.learning.prediction
    const right = correctOptionOf(prediction)
    const fetchMock = await open('/ai-basics/data-is-food', {
      [DETAIL]: json(200, aiDetail('data-is-food')),
      [PREDICTION]: json(200, { myGuess: { optionId: right, correct: true }, correctOptionId: right, why: prediction.why }),
    })

    await fireEvent.press(await screen.findByRole('radio', { name: prediction.options.find((o) => o.id === right)?.text }))
    await fireEvent.press(screen.getByRole('button', { name: 'Lock in my guess' }))

    expect(await screen.findByText('You guessed it!')).toBeTruthy()
    expect(screen.getByText(prediction.why)).toBeTruthy()
    expect(screen.getByText(lesson.big_idea)).toBeTruthy()
    const call = fetchMock.mock.calls.find(([u, init]) => String(u).includes('/prediction') && init?.method === 'POST')
    expect(JSON.parse(String(call?.[1]?.body))).toEqual({ optionId: right })
  })

  it('starts the lesson at its play screen, and again with ?again=1 when finished', async () => {
    await open('/ai-basics/data-is-food', { [DETAIL]: json(200, aiDetail('data-is-food', { status: 'finished' })) })

    await fireEvent.press(await screen.findByRole('button', { name: 'Try it again' }))
    await waitFor(() => expect(screen).toHavePathname('/ai-basics/data-is-food/play'))
    expect(screen).toHaveSearchParams({ slug: 'data-is-food', again: '1' })
  })

  it('says Continue for a lesson in progress', async () => {
    await open('/ai-basics/data-is-food', { [DETAIL]: json(200, aiDetail('data-is-food', { status: 'in_progress' })) })
    await fireEvent.press(await screen.findByRole('button', { name: 'Continue →' }))
    await waitFor(() => expect(screen).toHavePathname('/ai-basics/data-is-food/play'))
  })

  it('checks a due "Remember it?" round', async () => {
    const [q1, q2] = lesson.learning.recall
    const fetchMock = await open('/ai-basics/data-is-food', {
      [DETAIL]: json(200, aiDetail('data-is-food', { status: 'finished', recall: aiRecall('data-is-food') })),
      [RECALL]: json(200, {
        results: [q1, q2].map((q) => ({ questionId: q.id, correct: true, correctOptionId: correctOptionOf(q), why: q.why })),
        stars: null,
        nextDueAt: null,
      }),
    })

    expect(await screen.findByText('Remember it?')).toBeTruthy()
    for (const q of [q1, q2]) await fireEvent.press(screen.getByRole('radio', { name: q.options.find((o) => o.correct)?.text }))
    await fireEvent.press(screen.getByRole('button', { name: 'Check' }))

    expect(await screen.findByText(q1.why, { exact: false })).toBeTruthy()
    const call = fetchMock.mock.calls.find(([u]) => String(u).includes('/recall'))
    expect(JSON.parse(String(call?.[1]?.body)).round).toBe(1)
  })

  it('shows "Coming soon" instead of the start button for a lesson without an activity', async () => {
    await open('/ai-basics/data-is-food', { [DETAIL]: json(200, aiDetail('data-is-food', { hasActivity: false })) })
    expect(await screen.findByText('Coming soon')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Start the lesson →' })).toBeNull()
  })

  it('shows not found for an unknown lesson, and the error state with retry', async () => {
    await open('/ai-basics/data-is-food', { [DETAIL]: json(404, { error: { code: 'not_found', message: 'nope', details: [] } }) })
    expect(await screen.findByText("We couldn't find this lesson.")).toBeTruthy()
  })

  it('shows the error state with retry when the lesson fails to load', async () => {
    let fail = true
    await open('/ai-basics/data-is-food', { [DETAIL]: () => (fail ? SERVER_ERROR : json(200, aiDetail('data-is-food'))) })
    expect(await screen.findByText("We couldn't load this lesson. Try again.")).toBeTruthy()
    fail = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: lesson.title })).toBeTruthy()
  })
})
