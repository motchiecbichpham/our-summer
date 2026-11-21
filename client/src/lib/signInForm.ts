import { type MessageKey } from '../i18n'

export type SignInMode = 'sign-in' | 'sign-up'
export type SignInValues = { nickname: string; email: string; password: string }
export type SignInErrors = Partial<Record<keyof SignInValues, MessageKey>>

// Same rules as server/src/routes/authInput.ts.
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 128
export const NICKNAME_MAX = 40
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Field errors for the sign-in or create-account form. Empty when valid. */
export function validateSignIn(mode: SignInMode, values: SignInValues): SignInErrors {
  const errors: SignInErrors = {}
  if (mode === 'sign-up') {
    const nickname = values.nickname.trim()
    if (!nickname) errors.nickname = 'signin.errNickname'
    else if (nickname.length > NICKNAME_MAX) errors.nickname = 'signin.errNicknameLong'
  }
  if (!EMAIL.test(values.email.trim())) errors.email = 'signin.errEmail'
  if (values.password.length < PASSWORD_MIN) errors.password = 'signin.errPassword'
  else if (values.password.length > PASSWORD_MAX) errors.password = 'signin.errPasswordLong'
  return errors
}
