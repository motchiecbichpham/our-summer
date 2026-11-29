import { type AgeGroup, type AuthErrorField, type ContentLang, type PublicUser } from './types';
import { fieldOf, readApiError } from './errors';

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
  if (!res.ok) {
    const error = await readApiError(res)
    throw new AuthError(res.status, error.message, fieldOf(error, FIELDS))
  }
  return (await res.json()) as T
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
