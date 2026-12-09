import { type AgeGroup } from '../api/types'
import { type MessageKey } from '../i18n/messages'

export type SignInMode = 'sign-in' | 'sign-up'
/** `ageGroup` is '' until the student picks one (sign-up only). */
export type SignInValues = { nickname: string; email: string; password: string; ageGroup: AgeGroup | '' }
export type SignInErrors = Partial<Record<keyof SignInValues, MessageKey>>

export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 128
export const NICKNAME_MAX = 40
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function nicknameError(value: string): MessageKey | undefined {
  const nickname = value.trim()
  if (!nickname) return 'signin.errNickname'
  if (nickname.length > NICKNAME_MAX) return 'signin.errNicknameLong'
  return undefined
}

export const emailError = (value: string): MessageKey | undefined =>
  EMAIL.test(value.trim()) ? undefined : 'signin.errEmail'

export function passwordError(value: string): MessageKey | undefined {
  if (value.length < PASSWORD_MIN) return 'signin.errPassword'
  if (value.length > PASSWORD_MAX) return 'signin.errPasswordLong'
  return undefined
}

export function validateSignIn(mode: SignInMode, values: SignInValues): SignInErrors {
  const errors: SignInErrors = {}
  if (mode === 'sign-up') {
    errors.nickname = nicknameError(values.nickname)
    if (!values.ageGroup) errors.ageGroup = 'signin.errAge'
  }
  errors.email = emailError(values.email)
  errors.password = passwordError(values.password)
  for (const key of Object.keys(errors) as (keyof SignInValues)[]) if (!errors[key]) delete errors[key]
  return errors
}
