import * as SecureStore from 'expo-secure-store'

import { tokenStore } from '../auth/tokenStore'
import { ApiNetworkError, ApiRequestError, apiFetch, assetUrl, setUnauthorizedHandler } from './client'

const store = SecureStore as unknown as { __reset: () => void; __dump: () => Record<string, string> }
const fetchMock = jest.fn()

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

beforeEach(() => {
  store.__reset()
  fetchMock.mockReset()
  global.fetch = fetchMock as unknown as typeof fetch
  process.env.EXPO_PUBLIC_API_URL = 'http://api.test:3001'
  setUnauthorizedHandler(null)
})

describe('apiFetch', () => {
  it('adds the bearer header when a token is stored', async () => {
    await tokenStore.set('tok-123')
    fetchMock.mockResolvedValue(json(200, { ok: true }))

    await apiFetch('/api/auth/me')

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('http://api.test:3001/api/auth/me')
    expect(init.headers.Authorization).toBe('Bearer tok-123')
    expect(init.headers['Content-Type']).toBeUndefined()
  })

  it('sends no Authorization header without a token and JSON only with a body', async () => {
    fetchMock.mockResolvedValue(json(200, {}))

    await apiFetch('/api/x', { method: 'POST', body: { a: 1 } })

    const [, init] = fetchMock.mock.calls[0]
    expect(init.headers.Authorization).toBeUndefined()
    expect(init.headers['Content-Type']).toBe('application/json')
    expect(init.body).toBe('{"a":1}')
  })

  it('returns undefined on 204', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))
    await expect(apiFetch('/api/auth/sign-out', { method: 'POST' })).resolves.toBeUndefined()
  })

  it('throws ApiRequestError with the API error fields on non-2xx', async () => {
    fetchMock.mockResolvedValue(
      json(422, { error: { code: 'validation_failed', message: 'Bad', details: [{ field: 'email', message: 'm', code: 'invalid' }] } }),
    )
    const err = await apiFetch('/api/x').catch((e: unknown) => e)
    expect(err).toBeInstanceOf(ApiRequestError)
    expect(err).toMatchObject({ status: 422, code: 'validation_failed', message: 'Bad' })
    expect((err as ApiRequestError).details[0].field).toBe('email')
  })

  it('keeps the whole error body, for replies that carry more than the envelope', async () => {
    const reply = { error: { code: 'stale_progress', message: 'Changed', details: [] }, progress: { stateVersion: 4 } }
    fetchMock.mockResolvedValue(json(409, reply))

    const err = await apiFetch('/api/ai-practice/tool-or-friend/session/state', { method: 'POST', body: {} }).catch((e: unknown) => e)

    expect((err as ApiRequestError).code).toBe('stale_progress')
    expect((err as ApiRequestError).body).toEqual(reply)
  })

  it('clears the session and reports signed-out on 401', async () => {
    await tokenStore.set('tok-123')
    const onUnauthorized = jest.fn()
    setUnauthorizedHandler(onUnauthorized)
    fetchMock.mockResolvedValue(json(401, { error: { code: 'unauthorized', message: 'No', details: [] } }))

    await expect(apiFetch('/api/profile')).rejects.toBeInstanceOf(ApiRequestError)

    expect(store.__dump()).toEqual({})
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('still reports signed-out and throws the API error on 401 when the token cannot be cleared', async () => {
    await tokenStore.set('tok-123')
    const onUnauthorized = jest.fn()
    setUnauthorizedHandler(onUnauthorized)
    const clearSpy = jest.spyOn(tokenStore, 'clear').mockRejectedValueOnce(new Error('keychain locked'))
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
    fetchMock.mockResolvedValue(json(401, { error: { code: 'unauthorized', message: 'No', details: [] } }))

    await expect(apiFetch('/api/profile')).rejects.toBeInstanceOf(ApiRequestError)

    expect(onUnauthorized).toHaveBeenCalledTimes(1)
    expect(errorSpy).toHaveBeenCalledWith('Could not clear the stored session token', 'keychain locked')
    clearSpy.mockRestore()
    errorSpy.mockRestore()
  })

  it('keeps a newer token when a late 401 answers a request made with an older one', async () => {
    await tokenStore.set('token-A')
    const onUnauthorized = jest.fn()
    setUnauthorizedHandler(onUnauthorized)
    fetchMock.mockImplementation(async () => {
      await tokenStore.set('token-B')
      return json(401, { error: { code: 'unauthorized', message: 'No', details: [] } })
    })

    await expect(apiFetch('/api/profile')).rejects.toBeInstanceOf(ApiRequestError)

    expect(store.__dump()).toEqual({ os_session: 'token-B' })
    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it('keeps the token on a 401 when the call opts out (sign-in with a wrong password)', async () => {
    await tokenStore.set('tok-123')
    const onUnauthorized = jest.fn()
    setUnauthorizedHandler(onUnauthorized)
    fetchMock.mockResolvedValue(json(401, { error: { code: 'unauthorized', message: 'No', details: [] } }))

    await expect(apiFetch('/api/auth/sign-in', { method: 'POST', body: {}, resetSessionOn401: false })).rejects.toBeInstanceOf(ApiRequestError)

    expect(store.__dump()).toEqual({ os_session: 'tok-123' })
    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it('network failure is an ApiNetworkError and keeps the token', async () => {
    await tokenStore.set('tok-123')
    const onUnauthorized = jest.fn()
    setUnauthorizedHandler(onUnauthorized)
    fetchMock.mockRejectedValue(new TypeError('Network request failed'))

    await expect(apiFetch('/api/auth/me')).rejects.toBeInstanceOf(ApiNetworkError)

    expect(store.__dump()).toEqual({ os_session: 'tok-123' })
    expect(onUnauthorized).not.toHaveBeenCalled()
  })
})

describe('assetUrl', () => {
  it('assetUrl joins the base URL and an /api path once', () => {
    process.env.EXPO_PUBLIC_API_URL = 'http://api.test:3001/'
    expect(assetUrl('/api/case-studies/a/images/cover')).toBe('http://api.test:3001/api/case-studies/a/images/cover')
    process.env.EXPO_PUBLIC_API_URL = 'http://api.test:3001/api'
    expect(assetUrl('/api/x.png')).toBe('http://api.test:3001/api/x.png')
  })
})
