// Back is the previous screen, whichever tab it is in and however the page was opened: by the header's button, or by
// Android back and the iOS swipe (`router.back()`).
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library'
import { router, type Href } from 'expo-router'

import { aiDetail, aiSession, aiSummary, seedLessons } from '../testing/aiSeed'
import { homeWith, json, student, type Routes } from '../testing/fakeApi'
import { miniVolcano, volcanoDetail } from '../testing/labFixtures'
import { openLab, sessionWith, SLUG } from '../testing/labScreen'
import { resetSecureStore } from '../testing/renderApp'
import { labCtaLabelKey, translatorFor, type PracticeItem } from '../shared'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const LAB = `/chemistry-lab/${SLUG}/practice`
const DETAIL = `/chemistry-lab/${SLUG}`
const STARTED_AT = '2026-12-09T10:00:00.000Z'
const volcano: PracticeItem = { type: 'experiment', experiment: miniVolcano, recallDue: false, status: 'in_progress', startedAt: STARTED_AT, lastOpenedAt: STARTED_AT, finishedAt: null }

const ROUTES: Routes = {
  'GET /api/home': json(200, homeWith(null)),
  'GET /api/practice': json(200, { items: [volcano], counts: { all: 1, inProgress: 1, finished: 0 } }),
  [`GET /api/experiments/${SLUG}`]: json(200, volcanoDetail()),
  'GET /api/ai-lessons': json(200, { data: seedLessons().map((l) => aiSummary(l.slug)) }),
  'GET /api/ai-lessons/tool-or-friend': json(200, aiDetail('tool-or-friend')),
  'POST /api/ai-practice/tool-or-friend/start': json(200, { status: 'in_progress', startedAt: STARTED_AT, lastOpenedAt: STARTED_AT, finishedAt: null }),
  'GET /api/ai-practice/tool-or-friend/session': json(200, aiSession('tool-or-friend')),
}

const openAt = (path: string) => openLab(sessionWith(null), ROUTES, path)
const go = async (path: string) => {
  await act(async () => router.push(path as Href))
  await waitFor(() => expect(screen).toHavePathname(path))
}
const labOpen = () => screen.findByRole('link', { name: 'Exit' })
const headerBack = async () => fireEvent.press(screen.getByRole('link', { name: 'Back' }))
const at = (path: string) => waitFor(() => expect(screen).toHavePathname(path))

const BACKS: [string, () => Promise<unknown>][] = [
  ['the header button', async () => fireEvent.press(await labOpen())],
  ['Android back or a swipe', async () => act(async () => router.back())],
]

beforeEach(() => resetSecureStore())

describe('back from the lab', () => {
  it.each(BACKS)('opened from its experiment: back to the experiment, by %s', async (_by, back) => {
    await openAt('/chemistry-lab')
    await go(DETAIL)
    await go(LAB)
    await labOpen()
    await back()
    await at(DETAIL)
  })

  it.each(BACKS)('opened from Home: back to Home, by %s', async (_by, back) => {
    await openAt('/learn')
    await go(LAB)
    await labOpen()
    await back()
    await at('/learn')
  })

  it.each(BACKS)('opened from Practice: back to the experiment, then to Practice, by %s', async (_by, back) => {
    await openAt('/practice')
    await fireEvent.press(await screen.findByRole('link', { name: /^Mini volcano/ }))
    await at(DETAIL)
    await fireEvent.press(await screen.findByRole('button', { name: translatorFor('en')(labCtaLabelKey(volcanoDetail().myStatus)) }))
    await at(LAB)
    await labOpen()
    await back()
    await at(DETAIL)
    await headerBack()
    await at('/practice')
  })

  it('opened from Practice while Learn has other pages open: back to Practice', async () => {
    await openAt('/ai-basics')
    await go('/practice')
    await go(LAB)
    await fireEvent.press(await labOpen())
    await at('/practice')
  })
})

describe('back from the other pages', () => {
  it.each([
    ['/practice', DETAIL],
    ['/achievements', DETAIL],
    ['/learn', DETAIL],
    ['/practice', '/chemistry-lab'],
    ['/practice', '/ai-basics/tool-or-friend'],
    ['/achievements', '/ai-basics/tool-or-friend'],
  ])('from %s to %s and back', async (from, to) => {
    await openAt(from)
    await go(to)
    await headerBack()
    await at(from)
  })

  it('an AI activity goes back to its lesson', async () => {
    await openAt('/ai-basics/tool-or-friend')
    await go('/ai-basics/tool-or-friend/play')
    await screen.findByRole('button', { name: "Let's go" })
    await headerBack()
    await at('/ai-basics/tool-or-friend')
  })

  it('the next lesson goes back to the lesson before it', async () => {
    await openAt('/ai-basics/tool-or-friend')
    await fireEvent.press(await screen.findByRole('link', { name: /^Next: / }))
    await waitFor(() => expect(screen).not.toHavePathname('/ai-basics/tool-or-friend'))
    await headerBack()
    await at('/ai-basics/tool-or-friend')
  })
})

describe('buttons that name where they go', () => {
  it('"Back to the lesson" opens the lesson, even from an activity opened in Practice', async () => {
    await openLab(sessionWith(null), { ...ROUTES, 'GET /api/ai-practice/tool-or-friend/session': json(200, aiSession('tool-or-friend', { status: 'finished', attemptFinishedAt: STARTED_AT })) }, '/practice')
    await go('/ai-basics/tool-or-friend/play')
    await fireEvent.press(await screen.findByRole('button', { name: 'Back to the lesson' }))
    await at('/ai-basics/tool-or-friend')
    await headerBack()
    await at('/practice')
  })

  it('"Take the tour" returns to the one Home, with nothing to go back over', async () => {
    await openLab(sessionWith(null), { ...ROUTES, 'GET /api/profile': json(200, { profile: { ...student(), createdAt: STARTED_AT } }) }, '/life-science')
    await go('/profile')
    await fireEvent.press(await screen.findByRole('button', { name: translatorFor('en')('tour.take') }))
    await at('/learn')
    expect(screen.getAllByText('Hi Mai!', { includeHiddenElements: true })).toHaveLength(1)
  })
})
