import { type AgeGroup, type AuthErrorField, type ContentLang, type PublicUser } from './types';

export class AuthError extends Error {
  readonly status: number
  readonly field?: AuthErrorField

  constructor(status: number, message: string, field?: AuthErrorField) {
    super(message)
    this.name = 'AuthError'
    this.status = status
    this.field = field
  }
}

const FIELDS: readonly AuthErrorField[] = ['nickname', 'email', 'password', 'ageGroup']

async function request<T>(method: 'GET' | 'POST', path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api/auth/${path}`, {
      method,
      signal,
      headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
      body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
    })
  } catch (err) {
    if (signal?.aborted) throw err
    throw new AuthError(0, err instanceof Error ? err.message : 'Network error')
  }

  if (res.status === 204) return undefined as T
  let json: unknown = null
  try {
    json = await res.json()
  } catch {
  }
  if (!res.ok) {
    const { error, field } = (json ?? {}) as { error?: unknown; field?: unknown }
    throw new AuthError(
      res.status,
      typeof error === 'string' ? error : `Request failed (${res.status})`,
      FIELDS.find((f) => f === field),
    )
  }
  return json as T
}

export type SignUpValues = { nickname: string; email: string; password: string; lang: ContentLang; ageGroup: AgeGroup }
export type SignInValues = { email: string; password: string }

export const fetchMe = async (signal?: AbortSignal) =>
  (await request<{ user: PublicUser | null }>('GET', 'me', undefined, signal)).user

export const postSignUp = async (values: SignUpValues) =>
  (await request<{ user: PublicUser }>('POST', 'sign-up', values)).user

export const postSignIn = async (values: SignInValues) =>
  (await request<{ user: PublicUser }>('POST', 'sign-in', values)).user

export const postSignOut = () => request<void>('POST', 'sign-out')
