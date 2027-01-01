import { act, fireEvent, screen, testRouter, waitFor } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Text } from 'react-native'

import { aiDetail, aiPracticeItems, aiRecall, aiSummary, correctOptionOf, seedLesson, seedLessons, seedLevel, seedPrediction } from '../testing/aiSeed'
import { installFakeApi, json, student, type Routes } from '../testing/fakeApi'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const LIST = 'GET /api/ai-lessons'
const DETAIL = 'GET /api/ai-lessons/feed-the-machine'
const PREDICTION = 'POST /api/ai-lessons/feed-the-machine/prediction'
const RECALL = 'POST /api/ai-lessons/feed-the-machine/recall'
const SERVER_ERROR = json(500, { error: { code: 'internal', message: 'boom', details: [] } })
const PLAY_STUB = { '(tabs)/(learn,practice,life,machines,stars)/ai-basics/[slug]/play': () => <Text>Play screen</Text> }

const open = async (url: string, routes: Routes) => {
  await storeToken()
  const fetchMock = installFakeApi({ 'GET /api/auth/me': json(200, { user: student({ ageGroup: 'secondary' }) }), ...routes })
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
    const lessons = allSummaries().map((l) => (l.slug === 'what-can-ai-do' ? { ...l, status: 'finished' as const, recallDue: true } : l))
    const fetchMock = await open('/ai-basics', { [LIST]: json(200, { data: lessons }) })

    expect(await screen.findByText('Can, can’t, partly')).toBeTruthy()
    for (const lesson of seedLevel('secondary')) expect(screen.getByText(lesson.title)).toBeTruthy()
    expect(screen.getByText('1 of 9 finished')).toBeTruthy()
    expect(screen.getAllByTestId('lesson-finished', { includeHiddenElements: true })).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Remember it?' })).toBeTruthy()
    expect(screen.getByText(`Lesson 2 · Train · ${seedLesson('feed-the-machine').minutes} min`)).toBeTruthy()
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
    expect(await screen.findByText('Can, can’t, partly')).toBeTruthy()
  })

  it('shows the offline message when the network is down', async () => {
    await open('/ai-basics', { [LIST]: 'offline' })
    expect(await screen.findByText("Can't reach Our Summer. Check your connection and try again.")).toBeTruthy()
  })

  it('asks for the lessons again when the list is shown again', async () => {
    let finished = false
    const fetchMock = await open('/ai-basics', {
      [LIST]: () => json(200, { data: allSummaries().map((l) => (finished && l.number === 2 ? { ...l, status: 'finished' as const } : l)) }),
      [DETAIL]: json(200, aiDetail('feed-the-machine')),
    })
    expect(await screen.findByText('0 of 9 finished')).toBeTruthy()

    await fireEvent.press(screen.getByRole('link', { name: 'Feed the machine' }))
    await screen.findByRole('heading', { name: 'Feed the machine' })
    finished = true
    // Back, as the system back button does: the list under the lesson is shown again, not mounted anew.
    await act(() => testRouter.back())

    expect(await screen.findByText('1 of 9 finished')).toBeTruthy()
    expect(fetchMock.mock.calls.filter(([u]) => String(u).includes('/api/ai-lessons?'))).toHaveLength(2)
  })

  it('opens at the student’s level, shows the units, and switches level', async () => {
    await open('/ai-basics', { [LIST]: json(200, { data: allSummaries() }) })
    expect(await screen.findByText('Learning with AI')).toBeTruthy()
    expect(screen.queryByText('Tool or friend?')).toBeNull()

    await fireEvent.press(screen.getByRole('radio', { name: 'Primary (6–10)' }))
    expect(screen.getByText('Tool or friend?')).toBeTruthy()
    expect(screen.queryByText('Feed the machine')).toBeNull()
  })

  it('opens the mix once 2 lessons of the level are finished', async () => {
    const finished = allSummaries().map((l) => (l.number <= 2 ? { ...l, status: 'finished' as const } : l))
    await open('/ai-basics', { [LIST]: json(200, { data: finished }), 'GET /api/ai-practice/mix': json(200, { bigIdea: null, items: aiPracticeItems('feed-the-machine') }) })
    await fireEvent.press(await screen.findByRole('link', { name: 'Start the mix →' }))
    expect(await screen.findByText('From “Feed the machine”')).toBeTruthy()
    expect(screen).toHavePathname('/ai-basics/mix/secondary')
  })

  it('opens a lesson from its card', async () => {
    await open('/ai-basics', { [LIST]: json(200, { data: allSummaries() }), [DETAIL]: json(200, aiDetail('feed-the-machine')) })
    await fireEvent.press(await screen.findByRole('link', { name: 'Feed the machine' }))
    await waitFor(() => expect(screen).toHavePathname('/ai-basics/feed-the-machine'))
  })
})

describe('AI lesson', () => {
  const lesson = seedLesson('feed-the-machine')

  it('shows the hook, the meta line and the start button, with the big idea folded behind the guess', async () => {
    await open('/ai-basics/feed-the-machine', { [DETAIL]: json(200, aiDetail('feed-the-machine')) })

    expect(await screen.findByRole('heading', { name: lesson.title })).toBeTruthy()
    for (const fact of ['Lesson 2 of 9', 'Train', `${lesson.minutes} min`]) expect(screen.getByText(fact)).toBeTruthy()
    expect(screen.getByText('The puzzle')).toBeTruthy()
    expect(screen.getByText(lesson.hook)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Start the lesson →' })).toBeTruthy()
    expect(screen.getByText('The big idea')).toBeTruthy()
    expect(screen.queryByText(lesson.big_idea)).toBeNull()
    expect(screen.getByRole('link', { name: `Next: ${seedLesson('the-perfect-essay').title} →` })).toBeTruthy()
  })

  it('locks in a guess, then opens the why and the big idea', async () => {
    const prediction = seedPrediction('feed-the-machine')
    const right = correctOptionOf(prediction)
    const fetchMock = await open('/ai-basics/feed-the-machine', {
      [DETAIL]: json(200, aiDetail('feed-the-machine')),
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
    await open('/ai-basics/feed-the-machine', { [DETAIL]: json(200, aiDetail('feed-the-machine', { status: 'finished' })) })

    await fireEvent.press(await screen.findByRole('button', { name: 'Try it again' }))
    await waitFor(() => expect(screen).toHavePathname('/ai-basics/feed-the-machine/play'))
    expect(screen).toHaveSearchParams({ slug: 'feed-the-machine', again: '1' })
  })

  it('says Continue for a lesson in progress', async () => {
    await open('/ai-basics/feed-the-machine', { [DETAIL]: json(200, aiDetail('feed-the-machine', { status: 'in_progress' })) })
    await fireEvent.press(await screen.findByRole('button', { name: 'Continue →' }))
    await waitFor(() => expect(screen).toHavePathname('/ai-basics/feed-the-machine/play'))
  })

  it('checks a due "Remember it?" round', async () => {
    const [q1, q2] = lesson.learning.recall
    const fetchMock = await open('/ai-basics/feed-the-machine', {
      [DETAIL]: json(200, aiDetail('feed-the-machine', { status: 'finished', recall: aiRecall('feed-the-machine') })),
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
    await open('/ai-basics/feed-the-machine', { [DETAIL]: json(200, aiDetail('feed-the-machine', { hasActivity: false })) })
    expect(await screen.findByText('Coming soon')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Start the lesson →' })).toBeNull()
  })

  it('shows not found for an unknown lesson, and the error state with retry', async () => {
    await open('/ai-basics/feed-the-machine', { [DETAIL]: json(404, { error: { code: 'not_found', message: 'nope', details: [] } }) })
    expect(await screen.findByText("We couldn't find this lesson.")).toBeTruthy()
  })

  it('shows the error state with retry when the lesson fails to load', async () => {
    let fail = true
    await open('/ai-basics/feed-the-machine', { [DETAIL]: () => (fail ? SERVER_ERROR : json(200, aiDetail('feed-the-machine'))) })
    expect(await screen.findByText("We couldn't load this lesson. Try again.")).toBeTruthy()
    fail = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: lesson.title })).toBeTruthy()
  })
})

describe('AI lesson practice', () => {
  const URL = '/ai-basics/feed-the-machine/practice'
  const ITEMS = 'GET /api/ai-practice/feed-the-machine/items'
  const ANSWERS = 'POST /api/ai-practice/feed-the-machine/answers'
  const [item] = aiPracticeItems('feed-the-machine')
  const [seeded] = seedLesson('feed-the-machine').practice.items
  const wrong = item?.options.find((o) => o.id !== seeded?.answer)
  const right = item?.options.find((o) => o.id === seeded?.answer)

  it('explains a missed question, asks it again at the end, and scores the first tries', async () => {
    if (!item || !seeded || !wrong || !right) throw new Error('No practice')
    let correct = false
    await open(URL, { [ITEMS]: json(200, { bigIdea: 'The big idea to keep', items: [item] }), [ANSWERS]: () => json(200, { correct, correctOptionId: right.id, why: seeded.why }) })

    expect(await screen.findByText(`Hint: ${item.hint}`)).toBeTruthy()
    expect(screen.getByText(item.question)).toBeTruthy()
    expect(screen.getByText(item.text)).toBeTruthy()
    expect(screen.getByText(right.means)).toBeTruthy()
    await fireEvent.press(screen.getByRole('radio', { name: wrong.text }))
    await fireEvent.press(screen.getByRole('button', { name: 'Check' }))
    expect(await screen.findByText(seeded.why, { exact: false })).toBeTruthy()
    await fireEvent.press(screen.getByRole('button', { name: 'Next' }))

    expect(screen.getByText('Once more')).toBeTruthy()
    correct = true
    await fireEvent.press(screen.getByRole('radio', { name: right.text }))
    await fireEvent.press(screen.getByRole('button', { name: 'Check' }))
    await fireEvent.press(await screen.findByRole('button', { name: 'Next' }))
    expect(screen.getByText('0 of 1 right the first time')).toBeTruthy()
    expect(screen.getByText('The big idea to keep')).toBeTruthy()
  })

  it('asks to finish the lesson first', async () => {
    await open(URL, { [ITEMS]: json(409, { error: { code: 'not_finished', message: 'nope', details: [] } }) })
    expect(await screen.findByText('Finish the lesson first, then come back to practise.')).toBeTruthy()
  })
})
