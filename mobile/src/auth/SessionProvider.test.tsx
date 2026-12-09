import { act, render, screen, waitFor } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { Text } from 'react-native'

import { type AuthResponse, type PublicUser } from '../shared'
import { SessionProvider } from './SessionProvider'
import { tokenStore } from './tokenStore'
import { useAuth, useSession, type AuthActions } from './useSession'

const store = SecureStore as unknown as { __reset: () => void; __dump: () => Record<string, string> }
const fetchMock = jest.fn()
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const user: PublicUser = {
  id: 1, nickname: 'Mai', email: 'mai@example.com', preferredLang: 'en', isAdmin: false, ageGroup: 'primary',
} as PublicUser
const authResponse: AuthResponse = { user, token: 'new-token' }

let actions: AuthActions
function Probe() {
  const session = useSession()
  actions = useAuth()
  return <Text>{session.status === 'signed-in' ? `in:${session.user.nickname}` : session.status}</Text>
}

const mount = () => render(<SessionProvider><Probe /></SessionProvider>)

beforeEach(() => {
  store.__reset()
  fetchMock.mockReset()
  global.fetch = fetchMock as unknown as typeof fetch
  process.env.EXPO_PUBLIC_API_URL = 'http://api.test:3001'
})

describe('SessionProvider', () => {
  it('is signed out without calling the API when no token is stored', async () => {
    await mount()
    await waitFor(() => expect(screen.getByText('signed-out')).toBeTruthy())
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('loads the stored token, then signs in the user /me returns', async () => {
    await tokenStore.set('stored')
    fetchMock.mockResolvedValue(json(200, { user }))
    await mount()
    await waitFor(() => expect(screen.getByText('in:Mai')).toBeTruthy())
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer stored')
  })

  it('treats /me with a null user as signed-out and drops the token', async () => {
    await tokenStore.set('stale')
    fetchMock.mockResolvedValue(json(200, { user: null }))
    await mount()
    await waitFor(() => expect(screen.getByText('signed-out')).toBeTruthy())
    expect(store.__dump()).toEqual({})
  })

  it('is offline, not signed-out, and keeps the token when /me cannot be reached', async () => {
    await tokenStore.set('stored')
    fetchMock.mockRejectedValue(new TypeError('offline'))
    await mount()
    await waitFor(() => expect(screen.getByText('offline')).toBeTruthy())
    expect(store.__dump()).toEqual({ os_session: 'stored' })
  })

  it('refresh while signed in and offline stays signed in', async () => {
    await tokenStore.set('stored')
    fetchMock.mockResolvedValueOnce(json(200, { user }))
    await mount()
    await waitFor(() => expect(screen.getByText('in:Mai')).toBeTruthy())
    fetchMock.mockRejectedValueOnce(new TypeError('offline'))

    await act(async () => {
      await actions.refresh()
    })

    expect(screen.getByText('in:Mai')).toBeTruthy()
    expect(store.__dump()).toEqual({ os_session: 'stored' })
  })

  it('does not hide a failure that is not a network error', async () => {
    await tokenStore.set('stored')
    delete process.env.EXPO_PUBLIC_API_URL
    const spy = jest.spyOn(console, 'error').mockImplementation()
    await mount()
    await waitFor(() => expect(screen.getByText('signed-out')).toBeTruthy())
    expect(spy).toHaveBeenCalled()
    spy.mockRestore()
  })

  it('sign-in sends X-Session-Transport: bearer and stores the returned token', async () => {
    fetchMock.mockResolvedValueOnce(json(200, authResponse))
    await mount()
    await waitFor(() => expect(screen.getByText('signed-out')).toBeTruthy())

    await act(async () => {
      await actions.signIn({ email: 'mai@example.com', password: 'secret-pass' })
    })

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('http://api.test:3001/api/auth/sign-in')
    expect(init.headers['X-Session-Transport']).toBe('bearer')
    expect(store.__dump()).toEqual({ os_session: 'new-token' })
    expect(screen.getByText('in:Mai')).toBeTruthy()
  })

  it('a wrong password is an error, not a session reset', async () => {
    await tokenStore.set('keep')
    fetchMock.mockResolvedValueOnce(json(200, { user }))
    await mount()
    await waitFor(() => expect(screen.getByText('in:Mai')).toBeTruthy())
    fetchMock.mockResolvedValueOnce(json(401, { error: { code: 'unauthorized', message: 'No', details: [] } }))

    await act(async () => {
      await expect(actions.signIn({ email: 'a@b.co', password: 'wrong-pass' })).rejects.toMatchObject({ status: 401 })
    })

    expect(store.__dump()).toEqual({ os_session: 'keep' })
    expect(screen.getByText('in:Mai')).toBeTruthy()
  })

  it('a 401 on any other call moves the session to signed-out', async () => {
    await tokenStore.set('old')
    fetchMock.mockResolvedValueOnce(json(200, { user }))
    await mount()
    await waitFor(() => expect(screen.getByText('in:Mai')).toBeTruthy())
    fetchMock.mockResolvedValueOnce(json(401, { error: { code: 'unauthorized', message: 'No', details: [] } }))

    await act(async () => {
      await actions.refresh()
    })

    expect(screen.getByText('signed-out')).toBeTruthy()
    expect(store.__dump()).toEqual({})
  })

  it('sign-out clears the token even when the request fails', async () => {
    await tokenStore.set('old')
    fetchMock.mockResolvedValueOnce(json(200, { user }))
    await mount()
    await waitFor(() => expect(screen.getByText('in:Mai')).toBeTruthy())
    fetchMock.mockRejectedValueOnce(new TypeError('offline'))

    await act(async () => {
      await expect(actions.signOut()).resolves.toBeUndefined()
    })

    expect(store.__dump()).toEqual({})
    expect(screen.getByText('signed-out')).toBeTruthy()
  })

  it('never logs the token', async () => {
    const spies = (['log', 'warn', 'error', 'info', 'debug'] as const).map((m) => jest.spyOn(console, m).mockImplementation())
    fetchMock.mockResolvedValueOnce(json(200, authResponse))
    await mount()
    await waitFor(() => expect(screen.getByText('signed-out')).toBeTruthy())
    await act(async () => {
      await actions.signIn({ email: 'mai@example.com', password: 'secret-pass' })
    })
    const logged = JSON.stringify(spies.flatMap((s) => s.mock.calls))
    expect(logged).not.toContain('new-token')
    spies.forEach((s) => s.mockRestore())
  })
})
