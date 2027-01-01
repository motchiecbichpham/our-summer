import { act, fireEvent, screen, testRouter, waitFor, within } from 'expo-router/testing-library'
import { type ReactNode } from 'react'
import { Text } from 'react-native'

import { AI_BASICS_PATH, labPracticePath } from '../shared'
import { aiSummary } from '../testing/aiSeed'
import { homeWith, installFakeApi, json, rainbowMilk, student, type Routes } from '../testing/fakeApi'
import { experimentList, miniVolcano, rainbowMilkSummary } from '../testing/labFixtures'
import { courseList, howASeedGrows } from '../testing/lifeScienceFixtures'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

// The screens Home links to, built by later tasks: stubs here so the test can follow the links.
const LINKED_SCREENS = {
  '(tabs)/(machines)/ai-basics/index': () => <Text>AI Basics screen</Text>,
  '(tabs)/(learn,practice,life,machines,stars)/case-studies/index': () => <Text>Case studies screen</Text>,
  '(tabs)/(learn,practice,life,machines,stars)/device-hub/index': () => <Text>Device hub screen</Text>,
  '(tabs)/(learn,practice,life,machines,stars)/chemistry-lab/[slug]/practice': () => <Text>Practice screen</Text>,
}

const openHome = async (routes: Routes, stubs: Record<string, () => ReactNode> = {}) => {
  await storeToken()
  const fetchMock = installFakeApi({ 'GET /api/auth/me': json(200, { user: student() }), ...routes })
  await openApp('/learn', { ...LINKED_SCREENS, ...stubs })
  await screen.findByText('Hi Mai!')
  return fetchMock
}

const callsTo = (fetchMock: jest.Mock, method: string, path: string) =>
  fetchMock.mock.calls.filter(([url, init]) => String(url).includes(path) && (init?.method ?? 'GET') === method)

beforeEach(() => resetSecureStore())

describe('Home', () => {
  it('Home shows the suggestion from /api/home', async () => {
    const fetchMock = await openHome({ 'GET /api/home': json(200, homeWith(rainbowMilk())) })

    expect(await screen.findByText('Rainbow milk')).toBeTruthy()
    expect(screen.getByText("Today's mission")).toBeTruthy()
    expect(screen.getByText('Beginner')).toBeTruthy()
    expect(screen.getByText('10 min')).toBeTruthy()
    expect(screen.getByText('Finish it to earn 100 Summer Stars')).toBeTruthy()
    expect(screen.queryByText('Made for younger students — a quick warm-up.')).toBeNull()
    expect(callsTo(fetchMock, 'GET', '/api/home')[0][0]).toContain('lang=en')

    await fireEvent.press(screen.getByRole('button', { name: 'Start it →' }))
    expect(await screen.findByText('Practice screen')).toBeTruthy()
    expect(screen).toHavePathname('/chemistry-lab/rainbow-milk/practice')
  })

  it('fetches Home again when shown again after the lab, keeping the card on screen meanwhile', async () => {
    let status: 'not_started' | 'in_progress' = 'not_started'
    const fetchMock = await openHome({ 'GET /api/home': () => json(200, homeWith(rainbowMilk({ status }))) })
    await fireEvent.press(await screen.findByRole('button', { name: 'Start it →' }))
    expect(await screen.findByText('Practice screen')).toBeTruthy()
    status = 'in_progress'

    await act(() => testRouter.back())

    expect(await screen.findByRole('button', { name: 'Continue →' })).toBeTruthy()
    expect(callsTo(fetchMock, 'GET', '/api/home')).toHaveLength(2)
  })

  it('says Continue, adds the note for an older student and hides the stars once finished', async () => {
    await openHome({
      'GET /api/home': json(200, homeWith(rainbowMilk({ status: 'finished', matchesAgeGroup: false, needsAdult: true }), 'secondary')),
    })
    expect(await screen.findByRole('button', { name: 'Do it again →' })).toBeTruthy()
    expect(screen.getByText('Made for younger students — a quick warm-up.')).toBeTruthy()
    expect(screen.getByText('Needs an adult')).toBeTruthy()
    expect(screen.queryByText(/Summer Stars/)).toBeNull()
  })

  it('shows the empty state when nothing is published', async () => {
    await openHome({ 'GET /api/home': json(200, homeWith(null)) })
    expect(await screen.findByText('New missions are on their way.')).toBeTruthy()
  })

  it('shows the error state with retry when the request fails', async () => {
    let failing = true
    await openHome({
      'GET /api/home': () =>
        failing ? json(500, { error: { code: 'internal', message: 'boom', details: [] } }) : json(200, homeWith(rainbowMilk())),
    })
    expect(await screen.findByText("We couldn't load your first mission.")).toBeTruthy()
    failing = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Rainbow milk')).toBeTruthy()
  })

  it('links to the Learn sections at the web path shapes, with Home under them for Back', async () => {
    await openHome({ 'GET /api/home': json(200, homeWith(null)) })
    await fireEvent.press(await screen.findByRole('link', { name: 'AI Basics' }))
    expect(await screen.findByText('AI Basics screen')).toBeTruthy()
    expect(screen).toHavePathname(AI_BASICS_PATH)
    await testRouter.back()
    expect(screen).toHavePathname('/learn')
  })

  it('hides Case Studies and the Device hub while the IoT lab is rebuilt', async () => {
    await openHome({ 'GET /api/home': json(200, homeWith(null)) })
    expect(await screen.findByRole('link', { name: 'Life Science' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: /^Case Studies/ })).toBeNull()
    expect(screen.queryByRole('link', { name: /^Device hub/ })).toBeNull()
  })

  it('opens a web-shaped deep link on the Learn stack, with Home underneath', async () => {
    await storeToken()
    installFakeApi({ 'GET /api/auth/me': json(200, { user: student() }), 'GET /api/home': json(200, homeWith(null)) })
    await openApp(labPracticePath('rainbow-milk'), LINKED_SCREENS)
    expect(await screen.findByText('Practice screen')).toBeTruthy()
    expect(screen).toHavePathname('/chemistry-lab/rainbow-milk/practice')
    await testRouter.back()
    expect(screen).toHavePathname('/learn')
  })

  it('asks an account with no age range, saves it and then shows the suggestion', async () => {
    let ageGroup: 'primary' | null = null
    const fetchMock = await openHome({
      'GET /api/auth/me': () => json(200, { user: student({ ageGroup }) }),
      'GET /api/home': () => json(200, homeWith(ageGroup ? rainbowMilk() : null, ageGroup)),
      'PATCH /api/profile': () => {
        ageGroup = 'primary'
        return json(200, { profile: { ...student(), ageGroup } })
      },
    })
    await fireEvent.press(await screen.findByRole('button', { name: '6–10' }))
    expect(await screen.findByText('Rainbow milk')).toBeTruthy()
    expect(JSON.parse(callsTo(fetchMock, 'PATCH', '/api/profile')[0][1].body)).toEqual({ ageGroup: 'primary' })
  })
})

describe('Home layout (docs/specs/mobile-splash-login-home.md)', () => {
  type Rendered = { children?: (Rendered | string)[] | null } | string | null
  /** The given texts in the order they render. */
  const textOrder = (...texts: string[]) => {
    const found: string[] = []
    const walk = (node: Rendered | Rendered[]) => {
      if (Array.isArray(node)) return node.forEach(walk)
      if (typeof node === 'string') return void (texts.includes(node) && !found.includes(node) && found.push(node))
      node?.children?.forEach(walk)
    }
    walk(screen.toJSON() as Rendered | Rendered[])
    return found
  }

  it('shows the greeting, the Today’s mission banner, then the sections, in that order (AC-5, T-3)', async () => {
    await openHome({ 'GET /api/home': json(200, homeWith(rainbowMilk())) })
    expect(await screen.findByText('Rainbow milk')).toBeTruthy()
    expect(screen.getByText("Let's learn something!")).toBeTruthy()
    expect(textOrder('Hi Mai!', "Today's mission", 'What do you want to explore?')).toEqual(['Hi Mai!', "Today's mission", 'What do you want to explore?'])
  })

  it('with no age range, the age question replaces the banner and the grid still shows (T-3)', async () => {
    await openHome({
      'GET /api/auth/me': json(200, { user: student({ ageGroup: null }) }),
      'GET /api/home': json(200, homeWith(null, null)),
    })
    expect(await screen.findByText("How old are you? We'll pick a first mission that fits.")).toBeTruthy()
    expect(screen.queryByText("Today's mission")).toBeNull()
    expect(screen.getByText('What do you want to explore?')).toBeTruthy()
  })

  const LISTS: Routes = {
    'GET /api/experiments': json(200, experimentList([rainbowMilkSummary, miniVolcano])),
    'GET /api/life-science-courses': json(200, courseList([howASeedGrows])),
    'GET /api/ai-lessons': json(200, { data: [aiSummary('tool-or-friend')] }),
  }
  const pick = (path: string) => within(screen.getByTestId(`explore-${path}`))

  it('offers one item from each section in its own card, but not today’s mission again', async () => {
    await openHome({ 'GET /api/home': json(200, homeWith(rainbowMilk())), ...LISTS }, { '(tabs)/(learn,practice,life,machines,stars)/ai-basics/[slug]/index': () => <Text>Lesson screen</Text> })
    expect(await screen.findByText('Tool or friend?')).toBeTruthy()
    expect(pick('/chemistry-lab').getByText('Mini volcano')).toBeTruthy()
    expect(pick('/chemistry-lab').getByText('3 steps · 15 min')).toBeTruthy()
    expect(pick('/life-science').getByText('How a seed grows')).toBeTruthy()
    expect(screen.getAllByText('Rainbow milk')).toHaveLength(1)

    await fireEvent.press(screen.getByRole('link', { name: 'Tool or friend?' }))
    expect(await screen.findByText('Lesson screen')).toBeTruthy()
  })

  it('opens a section’s whole list from its name (AC-6)', async () => {
    await openHome({ 'GET /api/home': json(200, homeWith(null)), ...LISTS }, { '(tabs)/(learn,practice,life,machines,stars)/chemistry-lab/index': () => <Text>Chemistry Lab list</Text> })
    await fireEvent.press(await screen.findByRole('link', { name: 'Chemistry Lab' }))
    expect(await screen.findByText('Chemistry Lab list')).toBeTruthy()
    expect(screen).toHavePathname('/chemistry-lab')
  })

  it('shows the section itself when its list is empty or can’t load', async () => {
    await openHome({
      'GET /api/home': json(200, homeWith(null)),
      ...LISTS,
      'GET /api/experiments': json(200, experimentList([])),
      'GET /api/life-science-courses': 'offline',
    })
    expect(await screen.findByRole('link', { name: 'Chemistry Lab, Kitchen experiments' })).toBeTruthy()
    expect(await screen.findByRole('link', { name: 'Life Science, Plants, animals and you' })).toBeTruthy()
    expect(await screen.findByText('Tool or friend?')).toBeTruthy()
  })
})

describe('Home coach marks', () => {
  it('run once for a new student, step by step, and save tourDoneAt when skipped', async () => {
    const fetchMock = await openHome({
      'GET /api/auth/me': json(200, { user: student({ tourDoneAt: null }) }),
      'GET /api/home': json(200, homeWith(rainbowMilk())),
      'POST /api/profile/tour': json(200, { profile: student() }),
    })

    expect(await screen.findByText('Your first mission')).toBeTruthy()
    expect(screen.getByText('1 of 4')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()

    await fireEvent.press(screen.getByRole('button', { name: 'Next →' }))
    expect(screen.getByText('Summer Stars')).toBeTruthy()
    expect(screen.getByText('2 of 4')).toBeTruthy()

    await fireEvent.press(screen.getByRole('button', { name: 'Skip' }))
    await waitFor(() => expect(callsTo(fetchMock, 'POST', '/api/profile/tour')).toHaveLength(1))
    expect(JSON.parse(callsTo(fetchMock, 'POST', '/api/profile/tour')[0][1].body)).toEqual({})
    expect(screen.queryByText('Summer Stars')).toBeNull()
  })

  it('skip the card steps when there is no suggestion and end on Let’s go', async () => {
    await openHome({
      'GET /api/auth/me': json(200, { user: student({ tourDoneAt: null }) }),
      'GET /api/home': json(200, homeWith(null)),
      'POST /api/profile/tour': json(200, { profile: student() }),
    })
    expect(await screen.findByText('Your toy box')).toBeTruthy()
    expect(screen.getByText('1 of 2')).toBeTruthy()
    await fireEvent.press(screen.getByRole('button', { name: 'Next →' }))
    await fireEvent.press(screen.getByRole('button', { name: "Let's go" }))
    await waitFor(() => expect(screen.queryByText('Everything else')).toBeNull())
  })

  it('wait while a linked screen covers Home, then run when the student comes back', async () => {
    await storeToken()
    installFakeApi({
      'GET /api/auth/me': json(200, { user: student({ tourDoneAt: null }) }),
      'GET /api/home': json(200, homeWith(rainbowMilk())),
    })
    await openApp(labPracticePath('rainbow-milk'), LINKED_SCREENS)
    expect(await screen.findByText('Practice screen')).toBeTruthy()
    await waitFor(() => expect(screen.queryByText('Your first mission')).toBeNull())

    await testRouter.back()

    expect(await screen.findByText('Your first mission')).toBeTruthy()
  })

  it('do not run once tourDoneAt is set', async () => {
    await openHome({ 'GET /api/home': json(200, homeWith(rainbowMilk())) })
    await screen.findByText('Rainbow milk')
    expect(screen.queryByText('Your first mission')).toBeNull()
  })
})
