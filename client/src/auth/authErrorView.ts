// The rules that turn a failed sign-in or sign-up into what the form shows. Pure, so the web and the mobile app share them.
import { type AuthErrorField } from '../api/types'
import { type MessageKey } from '../i18n/messages'

export type AuthErrorView =
  | { kind: 'field'; field: AuthErrorField; message: MessageKey }
  | { kind: 'callout'; message: MessageKey; clearPassword?: boolean }

const FIELD_MESSAGES: Record<AuthErrorField, MessageKey> = {
  nickname: 'signin.errNickname',
  email: 'signin.errEmail',
  password: 'signin.errPassword',
  ageGroup: 'signin.errAge',
}

/** `status` is 0 for a failure with no HTTP answer; `field` is the input the API named, if any. */
export function authErrorViewOf(status: number, field?: AuthErrorField): AuthErrorView {
  if (status === 422 && field) return { kind: 'field', field, message: FIELD_MESSAGES[field] }
  if (status === 401) return { kind: 'callout', message: 'signin.errMismatch', clearPassword: true }
  if (status === 409) return { kind: 'field', field: 'email', message: 'signin.errEmailTaken' }
  if (status === 429) return { kind: 'callout', message: 'signin.errTooMany' }
  return { kind: 'callout', message: 'signin.errServer' }
}
