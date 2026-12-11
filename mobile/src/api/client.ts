// The one door from the mobile app to the Express /api: adds the bearer token, sends JSON, reads the error envelope.
import { clearTokenSafely, tokenStore } from '../auth/tokenStore'
import { readApiError, type ApiErrorDetail } from '../shared'

export const SESSION_TRANSPORT_HEADER = 'X-Session-Transport'
export const SESSION_TRANSPORT_BEARER = 'bearer'

export type ApiFetchInit = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
  headers?: Record<string, string>
  /** On a 401, clear the token and report signed-out (default). Sign-in and sign-up turn it off: a wrong password is a form error. */
  resetSessionOn401?: boolean
}

export class ApiRequestError extends Error {
  readonly status: number
  readonly code: string
  readonly details: ApiErrorDetail[]
  /** The whole error body: some replies carry more than the envelope (an AI save's 409 has the saved `progress`). */
  readonly body: unknown

  constructor(status: number, code: string, message: string, details: ApiErrorDetail[], body: unknown = null) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
    this.code = code
    this.details = details
    this.body = body
  }
}

/** `fetch` rejected: no connection, a timeout or an unreachable server. The session is left alone. */
export class ApiNetworkError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ApiNetworkError'
  }
}

let onUnauthorized: (() => void) | null = null

/** The session provider registers how a 401 moves the app to signed-out. */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler
}

function baseUrl(): string {
  const base = process.env.EXPO_PUBLIC_API_URL
  if (!base) throw new Error('EXPO_PUBLIC_API_URL is not set (see mobile/.env.example)')
  return base.replace(/\/+$/, '')
}

/** Resolves a URL the API returned (`/api/...`) against the server address. */
export function assetUrl(apiPath: string): string {
  const base = baseUrl()
  const path = apiPath.startsWith('/') ? apiPath : `/${apiPath}`
  return base.endsWith('/api') && path.startsWith('/api/') ? `${base}${path.slice('/api'.length)}` : `${base}${path}`
}

export async function apiFetch<T>(path: string, init: ApiFetchInit = {}): Promise<T> {
  const { method = 'GET', body, signal, headers: extra, resetSessionOn401 = true } = init
  const token = await tokenStore.get()
  const hasBody = body !== undefined
  const headers: Record<string, string> = {
    ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  }

  const url = assetUrl(path)
  let res: Response
  try {
    res = await fetch(url, { method, signal, headers, body: hasBody ? JSON.stringify(body) : undefined })
  } catch (err) {
    if (signal?.aborted) throw err
    throw new ApiNetworkError(err instanceof Error ? err.message : 'Network error')
  }

  if (res.status === 204) return undefined as T
  if (!res.ok) {
    const body: unknown = await res
      .clone()
      .json()
      .catch(() => null)
    const error = await readApiError(res)
    // Only the token this request used is dropped: a newer sign-in may have replaced it while the request was in flight.
    if (res.status === 401 && resetSessionOn401 && token && (await tokenStore.get()) === token) {
      await clearTokenSafely()
      onUnauthorized?.()
    }
    throw new ApiRequestError(res.status, error.code, error.message, error.details, body)
  }
  return (await res.json()) as T
}
