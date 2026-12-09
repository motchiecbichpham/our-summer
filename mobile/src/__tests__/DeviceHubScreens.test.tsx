import { fireEvent, screen } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'

import { installFakeApi, json, student, type Routes } from '../testing/fakeApi'
import { arduinoDetail, brainCategory, sensesCategory } from '../testing/hubFixtures'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))
jest.mock('expo-image', () => {
  const { View } = require('react-native')
  return { Image: (props: Record<string, unknown>) => <View testID="expo-image" {...props} /> }
})

const HUB = 'GET /api/device-hub'
const DETAIL = 'GET /api/device-hub/arduino-uno'
const SERVER_ERROR = json(500, { error: { code: 'internal', message: 'boom', details: [] } })
const HIDDEN = { includeHiddenElements: true }

const open = async (url: string, routes: Routes, user = student()) => {
  await storeToken()
  const fetchMock = installFakeApi({ 'GET /api/auth/me': json(200, { user }), ...routes })
  await openApp(url)
  return fetchMock
}

const urlsOf = (fetchMock: jest.Mock, path: string) =>
  fetchMock.mock.calls.map(([url]) => String(url)).filter((url) => url.includes(path))

beforeEach(async () => {
  resetSecureStore()
  await AsyncStorage.clear()
})

describe('Device Hub list', () => {
  it('renders the API items', async () => {
    const fetchMock = await open('/device-hub', { [HUB]: json(200, { categories: [brainCategory, sensesCategory] }) })

    expect(await screen.findByText('Arduino Uno')).toBeTruthy()
    expect(screen.getByText('ESP32')).toBeTruthy()
    expect(screen.getByText('DHT22')).toBeTruthy()
    expect(screen.getByText('Basic controller, easiest to learn')).toBeTruthy()
    expect(screen.getByText('3 devices')).toBeTruthy()
    const views = screen.getAllByTestId('expo-image', HIDDEN).map((v) => v.props.source.uri)
    expect(views).toContain('http://api.test:3001/api/device-hub/arduino-uno/images/front-right?v=seed')
    const url = urlsOf(fetchMock, '/api/device-hub')[0]
    expect(url).toContain('shelf=iot')
    expect(url).toContain('lang=en')
  })

  it('shows the empty state when the shelf is empty', async () => {
    await open('/device-hub', { [HUB]: json(200, { categories: [] }) })
    expect(await screen.findByText('No devices yet. Check back soon.')).toBeTruthy()
  })

  it('shows the error state with retry when the request fails', async () => {
    let failing = true
    await open('/device-hub', { [HUB]: () => (failing ? SERVER_ERROR : json(200, { categories: [brainCategory] })) })
    expect(await screen.findByText("We couldn't load the devices.")).toBeTruthy()

    failing = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Arduino Uno')).toBeTruthy()
  })

  it('says the app is unreachable when offline', async () => {
    await open('/device-hub', { [HUB]: 'offline' })
    expect(await screen.findByText("Can't reach Our Summer. Check your connection and try again.")).toBeTruthy()
  })

  it('narrows the list to a category', async () => {
    await open('/device-hub', { [HUB]: json(200, { categories: [brainCategory, sensesCategory] }) })
    await screen.findByText('Arduino Uno')

    await fireEvent.press(screen.getByRole('button', { name: /Senses: sensors/ }))

    expect(screen.queryByText('Arduino Uno')).toBeNull()
    expect(screen.getByText('DHT22')).toBeTruthy()
    expect(screen.getByText('1 device')).toBeTruthy()
  })

  it('loads the other published shelf from its tab', async () => {
    const fetchMock = await open('/device-hub', {
      [HUB]: () => {
        const last = urlsOf(global.fetch as jest.Mock, '/api/device-hub').at(-1) ?? ''
        return json(200, { categories: last.includes('shelf=lab') ? [] : [brainCategory] })
      },
    })
    await screen.findByText('Arduino Uno')

    await fireEvent.press(screen.getByRole('tab', { name: 'Chemistry lab materials' }))

    expect(await screen.findByText('No materials yet. Check back soon.')).toBeTruthy()
    expect(urlsOf(fetchMock, '/api/device-hub').at(-1)).toContain('shelf=lab')
  })

  it('opens a device from its card', async () => {
    await open('/device-hub', { [HUB]: json(200, { categories: [brainCategory] }), [DETAIL]: json(200, arduinoDetail()) })
    await fireEvent.press(await screen.findByRole('link', { name: /Arduino Uno/ }))

    expect(await screen.findByRole('heading', { name: 'Arduino Uno' })).toBeTruthy()
    expect(screen).toHavePathname('/device-hub/arduino-uno')
  })

  it('calls no drafts or admin endpoint and shows no draft UI, even for an admin', async () => {
    const fetchMock = await open(
      '/device-hub',
      { [HUB]: json(200, { categories: [brainCategory] }) },
      student({ isAdmin: true }),
    )
    await screen.findByText('Arduino Uno')

    const requested = fetchMock.mock.calls.map(([url]) => String(url))
    expect(requested.filter((url) => /admin|draft/i.test(url))).toEqual([])
    expect(screen.queryByText(/draft/i)).toBeNull()
    expect(screen.queryByRole('button', { name: /new object|design|create/i })).toBeNull()
  })
})

describe('Device Hub detail', () => {
  it('shows the six-view front drawing, its category, role and what it is modelled on', async () => {
    await open('/device-hub/arduino-uno', { [DETAIL]: json(200, arduinoDetail()) })

    expect(await screen.findByRole('heading', { name: 'Arduino Uno' })).toBeTruthy()
    expect(screen.getByText('Brain: controllers')).toBeTruthy()
    expect(screen.getByText('What it does')).toBeTruthy()
    expect(screen.getByText('Basic controller, easiest to learn')).toBeTruthy()
    expect(screen.getByText('Modelled on')).toBeTruthy()
    expect(screen.getByText('Arduino Uno R3')).toBeTruthy()
    const views = screen.getAllByTestId('expo-image', HIDDEN).map((v) => v.props.source.uri)
    for (const view of ['front-right', 'back-right', 'back-left', 'front-left', 'top', 'bottom']) {
      expect(views).toContain(`http://api.test:3001/api/device-hub/arduino-uno/images/${view}?v=seed`)
    }
    expect(screen.getByLabelText('Arduino Uno, Top')).toBeTruthy()
  })

  it('says when the part is not found', async () => {
    await open('/device-hub/nope', { 'GET /api/device-hub/nope': json(404, { error: { code: 'not_found', message: 'x', details: [] } }) })
    expect(await screen.findByText("We couldn't find this part.")).toBeTruthy()
  })

  it('shows the error state with retry when the request fails', async () => {
    let failing = true
    await open('/device-hub/arduino-uno', { [DETAIL]: () => (failing ? SERVER_ERROR : json(200, arduinoDetail())) })
    expect(await screen.findByText("We couldn't load this device.")).toBeTruthy()

    failing = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: 'Arduino Uno' })).toBeTruthy()
  })
})
