import { type SignInInput, type SignUpInput } from '../auth/accounts.js'
import { type AgeGroup } from '../types/caseStudy.js'
import { type AuthErrorField } from '../types/user.js'
import { parseLang } from './shared/params.js'

export const NICKNAME_MAX = 40
export const EMAIL_MAX = 254
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 128
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CONTROL = /\p{Cc}/u

export type InputResult<T> = { ok: true; value: T } | { ok: false; field: AuthErrorField; error: string }

export const field = (body: unknown, name: string): unknown =>
  typeof body === 'object' && body !== null ? (body as Record<string, unknown>)[name] : undefined

export function normaliseEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const email = value.trim().toLowerCase()
  return email.length <= EMAIL_MAX && EMAIL.test(email) ? email : null
}

export const validPassword = (value: unknown): value is string =>
  typeof value === 'string' && value.length >= PASSWORD_MIN && value.length <= PASSWORD_MAX

export const NICKNAME_ERROR = `nickname must be 1 to ${NICKNAME_MAX} characters`
export const EMAIL_ERROR = 'email must be a valid address'
export const PASSWORD_ERROR = `password must be ${PASSWORD_MIN} to ${PASSWORD_MAX} characters`

export const AGE_GROUPS: readonly AgeGroup[] = ['primary', 'secondary', 'high_school']
export const AGE_GROUP_ERROR = 'choose an age range'

export const parseAgeGroup = (value: unknown): AgeGroup | null =>
  typeof value === 'string' && (AGE_GROUPS as readonly string[]).includes(value) ? (value as AgeGroup) : null

export function parseNickname(value: unknown): string | null {
  const nickname = typeof value === 'string' ? value.trim() : ''
  return nickname && nickname.length <= NICKNAME_MAX && !CONTROL.test(nickname) ? nickname : null
}

export function parseSignUp(body: unknown): InputResult<SignUpInput> {
  const nickname = parseNickname(field(body, 'nickname'))
  if (!nickname) return { ok: false, field: 'nickname', error: NICKNAME_ERROR }
  const email = normaliseEmail(field(body, 'email'))
  if (!email) return { ok: false, field: 'email', error: EMAIL_ERROR }
  const password = field(body, 'password')
  if (!validPassword(password)) return { ok: false, field: 'password', error: PASSWORD_ERROR }
  const ageGroup = parseAgeGroup(field(body, 'ageGroup'))
  if (!ageGroup) return { ok: false, field: 'ageGroup', error: AGE_GROUP_ERROR }
  return { ok: true, value: { nickname, email, password, lang: parseLang(field(body, 'lang')) ?? 'en', ageGroup } }
}

export function parseSignIn(body: unknown): SignInInput | null {
  const email = normaliseEmail(field(body, 'email'))
  const password = field(body, 'password')
  return email && validPassword(password) ? { email, password } : null
}
