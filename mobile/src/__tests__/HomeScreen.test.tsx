import { act, fireEvent, screen, testRouter, waitFor } from 'expo-router/testing-library'
import { Text } from 'react-native'

import { AI_BASICS_PATH, labPracticePath } from '../shared'
import { homeWith, installFakeApi, json, rainbowMilk, student, type Routes } from '../testing/fakeApi'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

// The screens Home links to, built by later tasks: stubs here so the test can follow the links.
const LINKED_SCREENS = {
  '(tabs)/(learn)/ai-basics/index': () => <Text>AI Basics screen</Text>,
  '(tabs)/(learn)/case-studies/index': () => <Text>Case studies screen</Text>,
  '(tabs)/(learn)/device-hub/index': () => <Text>Device hub screen</Text>,
  '(tabs)/(learn)/chemistry-lab/[slug]/practice': () => <Text>Practice screen</Text>,
}

const openHome = async (routes: Routes) => {
  await storeToken()
  const fetchMock = installFakeApi({ 'GET /api/auth/me': json(200, { user: student() }), ...routes })
  await openApp('/learn', LINKED_SCREENS)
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
    expect(screen.getAllByText('Chemistry Lab')).toHaveLength(2) // the card's kind and the Learn link
    expect(screen.getByText('Beginner')).toBeTruthy()
    expect(screen.getByText('10 min')).toBeTruthy()
    expect(screen.getByText('Finish it to earn ★ 100 Summer Stars, +50 with no mistakes.')).toBeTruthy()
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

  it('links to Case Studies and the Device hub', async () => {
    await openHome({ 'GET /api/home': json(200, homeWith(null)) })
    await fireEvent.press(await screen.findByRole('link', { name: 'Case Studies' }))
    expect(await screen.findByText('Case studies screen')).toBeTruthy()
    expect(screen).toHavePathname('/case-studies')
    await testRouter.back()
    await fireEvent.press(await screen.findByRole('link', { name: 'Device hub' }))
    expect(await screen.findByText('Device hub screen')).toBeTruthy()
    expect(screen).toHavePathname('/device-hub')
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
