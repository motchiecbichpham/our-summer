import { type SignInInput, type SignUpInput } from '../auth/accounts.js'
import { type AuthErrorField } from '../types/user.js'
import { parseLang } from './caseStudyFilters.js'

// Same rules as client/src/lib/signInForm.ts.
export const NICKNAME_MAX = 40
export const EMAIL_MAX = 254
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 128
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CONTROL = /\p{Cc}/u

export type InputResult<T> = { ok: true; value: T } | { ok: false; field: AuthErrorField; error: string }

const field = (body: unknown, name: string): unknown =>
  typeof body === 'object' && body !== null ? (body as Record<string, unknown>)[name] : undefined

/** Trimmed, lower-cased email, or null when it isn't a valid address. */
export function normaliseEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const email = value.trim().toLowerCase()
  return email.length <= EMAIL_MAX && EMAIL.test(email) ? email : null
}

const validPassword = (value: unknown): value is string =>
  typeof value === 'string' && value.length >= PASSWORD_MIN && value.length <= PASSWORD_MAX

/** Checks nickname, email, then password, and reports the first invalid field. */
export function parseSignUp(body: unknown): InputResult<SignUpInput> {
  const rawNickname = field(body, 'nickname')
  const nickname = typeof rawNickname === 'string' ? rawNickname.trim() : ''
  if (!nickname || nickname.length > NICKNAME_MAX || CONTROL.test(nickname)) {
    return { ok: false, field: 'nickname', error: `nickname must be 1 to ${NICKNAME_MAX} characters` }
  }
  const email = normaliseEmail(field(body, 'email'))
  if (!email) return { ok: false, field: 'email', error: 'email must be a valid address' }
  const password = field(body, 'password')
  if (!validPassword(password)) {
    return { ok: false, field: 'password', error: `password must be ${PASSWORD_MIN} to ${PASSWORD_MAX} characters` }
  }
  return { ok: true, value: { nickname, email, password, lang: parseLang(field(body, 'lang')) ?? 'en' } }
}

/** Sign-in input, or null when anything is missing or malformed (answered with the generic 401). */
export function parseSignIn(body: unknown): SignInInput | null {
  const email = normaliseEmail(field(body, 'email'))
  const password = field(body, 'password')
  return email && validPassword(password) ? { email, password } : null
}
