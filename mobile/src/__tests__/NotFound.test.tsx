import { screen } from 'expo-router/testing-library'

import { installFakeApi, json, student } from '../testing/fakeApi'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

beforeEach(() => resetSecureStore())

describe('Unknown paths', () => {
  it('open Learn', async () => {
    await storeToken()
    installFakeApi({
      'GET /api/auth/me': json(200, { user: student() }),
      'GET /api/home': json(200, { ageGroup: 'primary', suggestion: null }),
    })
    await openApp('/no/such/path')

    expect(await screen.findByText('Hi Mai!')).toBeTruthy()
    expect(screen).toHavePathname('/learn')
  })
})
