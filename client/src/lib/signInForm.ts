import { type MessageKey } from '../i18n'

export type SignInMode = 'sign-in' | 'sign-up'
export type SignInValues = { name: string; email: string; password: string }
export type SignInErrors = Partial<Record<keyof SignInValues, MessageKey>>

export const PASSWORD_MIN = 8
export const NAME_MAX = 60
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Field errors for the sign-in or create-account form. Empty when valid. */
export function validateSignIn(mode: SignInMode, values: SignInValues): SignInErrors {
  const errors: SignInErrors = {}
  if (mode === 'sign-up') {
    const name = values.name.trim()
    if (!name) errors.name = 'signin.errName'
    else if (name.length > NAME_MAX) errors.name = 'signin.errNameLong'
  }
  if (!EMAIL.test(values.email.trim())) errors.email = 'signin.errEmail'
  if (values.password.length < PASSWORD_MIN) errors.password = 'signin.errPassword'
  return errors
}
