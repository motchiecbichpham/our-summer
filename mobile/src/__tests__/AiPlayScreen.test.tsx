import { act, fireEvent, screen, waitFor, within } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'

import { aiDetail, aiProgress, aiSession, correctOptionOf, seedLesson, seedPrediction } from '../testing/aiSeed'
import { installFakeApi, json, student, type Routes } from '../testing/fakeApi'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'
import { runBeforeSignOut, type AiProgress, type AiSortActivity, type AiSortState, type StarResult } from '../shared'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const SLUG = 'what-can-ai-do'
const BASE = `/api/ai-practice/${SLUG}`
const START = `POST ${BASE}/start`
const SESSION = `GET ${BASE}/session`
const SAVE = `POST ${BASE}/session/state`
const RESTART = `POST ${BASE}/session/restart`
const PREDICTION = `POST /api/ai-lessons/${SLUG}/prediction`
const LESSON = `GET /api/ai-lessons/${SLUG}`
const SERVER_ERROR = json(500, { error: { code: 'internal', message: 'boom', details: [] } })
const NOT_FOUND = json(404, { error: { code: 'not_found', message: 'nope', details: [] } })
const STARTED = json(200, { status: 'in_progress', startedAt: '2026-12-09T10:00:00.000Z', lastOpenedAt: '2026-12-09T10:00:00.000Z', finishedAt: null })
const STARS: StarResult = { awards: [{ kind: 'first', stars: 20, contentKind: 'ai_lesson', contentSlug: SLUG, contentTitle: 'Can, can’t, partly', awardedAt: '2026-12-09T10:05:00.000Z' }], totalBefore: 0, totalAfter: 20, levelBefore: 1, levelAfter: 1 }

const lesson = seedLesson(SLUG)
const activity = lesson.activity as AiSortActivity
const binLabel = (id: string) => activity.bins.find((b) => b.id === id)?.label ?? id

/** The state saves, answered in order: each a new version; the one that places the last card finishes, with stars. */
function saves(): () => ReturnType<typeof json> {
  let version = 0
  return () => {
    version += 1
    const done = version === activity.cards.length
    const progress: AiProgress = aiProgress({ stateVersion: version, activeSeconds: 42, attemptFinishedAt: done ? '2026-12-09T10:05:00.000Z' : null, status: done ? 'finished' : 'in_progress' })
    return json(200, { progress, done, ...(done ? { stars: STARS } : {}) })
  }
}

const open = async (routes: Routes, url = `/ai-basics/${SLUG}/play`) => {
  await storeToken()
  const fetchMock = installFakeApi({ 'GET /api/auth/me': json(200, { user: student() }), [START]: STARTED, ...routes })
  await openApp(url)
  return fetchMock
}

const bodiesOf = (fetchMock: jest.Mock, route: string) =>
  fetchMock.mock.calls
    .filter(([url, init]) => `${init?.method ?? 'GET'} ${String(url).split('?')[0].replace('http://api.test:3001', '')}` === route)
    .map(([, init]) => JSON.parse(String(init?.body)))

const place = async (card: (typeof activity.cards)[number]) => {
  await fireEvent.press(screen.getByRole('button', { name: card.label }))
  await fireEvent.press(screen.getByRole('button', { name: `${binLabel(card.bin)}: Put it here` }))
}

beforeEach(async () => {
  resetSecureStore()
  await AsyncStorage.clear()
})

describe('AI lesson play', () => {
  it('plays a lesson: intro, moves saved, the guess before the last card, what happened, then done with stars', async () => {
    const prediction = seedPrediction(SLUG)
    const right = correctOptionOf(prediction)
    const fetchMock = await open({
      [SESSION]: json(200, aiSession(SLUG)),
      [SAVE]: saves(),
      [PREDICTION]: json(200, { myGuess: { optionId: right, correct: true }, correctOptionId: right, why: prediction.why }),
    })

    expect(await screen.findByText(lesson.hook)).toBeTruthy()
    expect(screen.getByText(lesson.goal)).toBeTruthy()
    await fireEvent.press(screen.getByRole('button', { name: "Let's go" }))
    expect(screen.getByText(lesson.task)).toBeTruthy()

    const cards = activity.cards
    for (const card of cards.slice(0, -1)) await place(card)
    expect(await screen.findByText(`Right bin for “${cards[cards.length - 2]?.label}”.`)).toBeTruthy()
    expect(within(screen.getByTestId('play-top')).getByText(`${cards.length - 1} of ${cards.length}`)).toBeTruthy()
    await waitFor(() => expect(bodiesOf(fetchMock, SAVE)).toHaveLength(cards.length - 1))
    const firstSave = bodiesOf(fetchMock, SAVE)[0]
    expect(firstSave.stateVersion).toBe(0)
    expect((firstSave.state as AiSortState).placed).toEqual([{ card: cards[0]?.id, bin: cards[0]?.bin }])

    // The last card is the key moment: the guess comes first, and nothing is saved until it is locked in.
    const lastCard = cards[cards.length - 1]
    if (!lastCard) throw new Error('No cards')
    await place(lastCard)
    expect(await screen.findByText('Before you go on…')).toBeTruthy()
    expect(bodiesOf(fetchMock, SAVE)).toHaveLength(cards.length - 1)
    await fireEvent.press(screen.getByRole('radio', { name: prediction.options.find((o) => o.id === right)?.text }))
    await fireEvent.press(screen.getByRole('button', { name: "That's my guess →" }))

    expect(await screen.findByText('What happened?')).toBeTruthy()
    expect(screen.getByText(prediction.why)).toBeTruthy()
    await waitFor(() => expect(bodiesOf(fetchMock, SAVE)).toHaveLength(cards.length))
    expect(bodiesOf(fetchMock, PREDICTION)[0]).toEqual({ optionId: right })
    await fireEvent.press(screen.getByRole('button', { name: 'Next' }))

    expect(await screen.findByText('Lesson done!')).toBeTruthy()
    expect(screen.getByText('What you learned')).toBeTruthy()
    expect(screen.getByText('No mistakes!')).toBeTruthy()
    expect(screen.getByText('+20 Summer Stars')).toBeTruthy()
    expect(screen.getByText('Try a “What if?”')).toBeTruthy()
  })

  it('shows a Primary lesson’s worked example first', async () => {
    const primary = seedLesson('tool-or-friend')
    await storeToken()
    installFakeApi({
      'GET /api/auth/me': json(200, { user: student() }),
      'POST /api/ai-practice/tool-or-friend/start': STARTED,
      'GET /api/ai-practice/tool-or-friend/session': json(200, aiSession('tool-or-friend')),
    })
    await openApp('/ai-basics/tool-or-friend/play')

    expect(await screen.findByText('Watch one first')).toBeTruthy()
    expect(screen.getByText(primary.worked_example ?? '')).toBeTruthy()
  })

  it('counts a wrong bin with its why, and takes the card back out', async () => {
    await open({ [SESSION]: json(200, aiSession(SLUG, { activeSeconds: 5 })), [SAVE]: saves() })
    const card = activity.cards[0]
    if (!card) throw new Error('No cards')
    const wrong = activity.bins.find((b) => b.id !== card.bin)?.id ?? ''

    expect(await screen.findByText('Welcome back! Everything you did is still here.')).toBeTruthy()
    await fireEvent.press(screen.getByRole('button', { name: card.label }))
    await fireEvent.press(screen.getByRole('button', { name: `${binLabel(wrong)}: Put it here` }))

    expect(await screen.findByText(`Not that bin. ${card.why}`)).toBeTruthy()
    await fireEvent.press(screen.getByRole('button', { name: `Take it out: ${card.label}` }))
    expect(screen.getByRole('button', { name: card.label })).toBeTruthy()
  })

  it('runs a What if from the completion dialog and shows the guess against what happened', async () => {
    const whatIf = lesson.learning.what_ifs[0]
    if (!whatIf) throw new Error('No What if')
    const guess = whatIf.options.find((o) => !o.correct)
    const right = correctOptionOf(whatIf)
    const finished = aiProgress({ status: 'finished', attemptFinishedAt: '2026-12-09T10:05:00.000Z', state: { mode: 'sort', placed: activity.cards.map((c) => ({ card: c.id, bin: c.bin })) } })
    const fetchMock = await open({
      [SESSION]: json(200, aiSession(SLUG, finished)),
      [`POST ${BASE}/what-ifs/${whatIf.id}`]: json(200, { correct: false, correctOptionId: right, why: whatIf.why }),
    })

    expect(await screen.findByText('Lesson done!')).toBeTruthy()
    await fireEvent.press(screen.getByRole('link', { name: new RegExp(`^${whatIf.label.replace('?', '\\?')}`) }))
    await fireEvent.press(screen.getByRole('radio', { name: guess?.text }))
    await fireEvent.press(screen.getByRole('button', { name: 'Try it →' }))

    expect(await screen.findByText(`Trying: ${whatIf.label}`)).toBeTruthy()
    expect(await screen.findByText(whatIf.why)).toBeTruthy()
    expect(screen.getByText(`What happened: ${whatIf.options.find((o) => o.id === right)?.text}`)).toBeTruthy()
    expect(bodiesOf(fetchMock, `POST ${BASE}/what-ifs/${whatIf.id}`)[0]).toEqual({ guessOptionId: guess?.id })
    await fireEvent.press(screen.getByRole('button', { name: 'Back to the results' }))
    expect(await screen.findByText('Lesson done!')).toBeTruthy()
  })

  it('starts again from ?again=1, keeping the best time', async () => {
    const finished = aiProgress({ status: 'finished', bestSeconds: 95, attemptFinishedAt: '2026-12-09T10:05:00.000Z' })
    const fetchMock = await open(
      { [SESSION]: json(200, aiSession(SLUG, finished)), [RESTART]: json(200, { progress: aiProgress({ attempt: 2, stateVersion: 3, bestSeconds: 95 }) }) },
      `/ai-basics/${SLUG}/play?again=1`,
    )

    expect(await screen.findByText('Your work will be cleared. Your best time stays: 1:35.')).toBeTruthy()
    await fireEvent.press(screen.getByRole('button', { name: 'Start again' }))
    expect(await screen.findByRole('button', { name: "Let's go" })).toBeTruthy()
    expect(bodiesOf(fetchMock, RESTART)).toHaveLength(1)
  })

  it('reloads the saved progress when another device saved first', async () => {
    const card = activity.cards[0]
    if (!card) throw new Error('No cards')
    const theirs = aiProgress({ stateVersion: 7, activeSeconds: 60, state: { mode: 'sort', placed: [{ card: card.id, bin: card.bin }] } })
    await open({
      [SESSION]: json(200, aiSession(SLUG, { activeSeconds: 5 })),
      [SAVE]: json(409, { error: { code: 'stale_progress', message: 'changed', details: [] }, progress: theirs }),
    })

    const other = activity.cards[1]
    if (!other) throw new Error('No cards')
    await screen.findByRole('button', { name: other.label })
    await place(other)
    expect(await screen.findByText('This lesson changed in another tab, so we loaded the latest.')).toBeTruthy()
    expect(screen.getByRole('button', { name: other.label })).toBeTruthy()
    expect(screen.queryByRole('button', { name: card.label })).toBeNull()
  })

  it('goes back to the lesson it was opened from', async () => {
    await open({ [LESSON]: json(200, aiDetail(SLUG)), [SESSION]: json(200, aiSession(SLUG)) }, `/ai-basics/${SLUG}`)
    await fireEvent.press(await screen.findByRole('button', { name: 'Start the lesson →' }))
    await fireEvent.press(await screen.findByRole('link', { name: 'Back' }))

    await waitFor(() => expect(screen).toHavePathname(`/ai-basics/${SLUG}`))
  })

  it('registers a flush so sign-out sends a move whose save failed', async () => {
    let online = false
    const answer = saves()
    const fetchMock = await open({ [SESSION]: json(200, aiSession(SLUG)), [SAVE]: () => (online ? answer() : 'offline') })
    await fireEvent.press(await screen.findByRole('button', { name: "Let's go" }))
    const card = activity.cards[0]
    if (!card) throw new Error('No cards')
    await place(card)
    await waitFor(() => expect(bodiesOf(fetchMock, SAVE)).toHaveLength(1))

    online = true
    await act(async () => {
      await runBeforeSignOut()
    })

    expect(bodiesOf(fetchMock, SAVE)).toHaveLength(2)
  })

  it('shows Coming soon for a lesson without an activity', async () => {
    await open({ [START]: NOT_FOUND, [LESSON]: json(200, aiDetail(SLUG, { hasActivity: false })) })
    expect(await screen.findByText('Coming soon')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Back' })).toBeTruthy()
  })

  it('shows the error state with retry when the session fails to load', async () => {
    let fail = true
    await open({ [SESSION]: () => (fail ? SERVER_ERROR : json(200, aiSession(SLUG))) })
    expect(await screen.findByText("We couldn't open the lesson.")).toBeTruthy()
    fail = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('button', { name: "Let's go" })).toBeTruthy()
  })
})
