// The profile's pure rules (docs/specs/profile.md): the avatar initial, the current-password check and which message a
// failed profile call shows. Pure, so the web and the mobile app share them: each maps its own error class to a status
// and a field, then asks `profileErrorOf`.
import { type ProfileErrorField } from '../api/types'
import { type MessageKey } from '../i18n/messages'

/** The fields a profile error can name in `details` (server/src/routes/profileInput.ts). */
export const PROFILE_ERROR_FIELDS: readonly ProfileErrorField[] = ['nickname', 'email', 'password', 'currentPassword', 'lang', 'ageGroup']

/** The notice after deleting the account: web `location.state.notice` on /case-studies, mobile `?notice=` on Start. */
export const ACCOUNT_DELETED_NOTICE = 'accountDeleted'

export const initialOf = (nickname: string) => [...nickname.trim()][0] ?? '?'

/** The current password is only checked for being there; the server checks it is right. */
export const currentPasswordError = (value: string): MessageKey | undefined => (value ? undefined : 'profile.errCurrentRequired')

export type ProfileErrorView =
  | { kind: 'field'; field: ProfileErrorField; message: MessageKey }
  | { kind: 'form'; message: MessageKey }
  | { kind: 'signed-out' }

const FIELD_MESSAGES: Record<ProfileErrorField, MessageKey> = {
  nickname: 'signin.errNickname',
  email: 'signin.errEmail',
  password: 'signin.errPassword',
  currentPassword: 'profile.errCurrentRequired',
  lang: 'profile.errServer',
  ageGroup: 'signin.errAge',
}

/** What a failed profile call shows, from its HTTP status and the field the API named (if any). */
export function profileErrorOf(status: number, field?: ProfileErrorField): ProfileErrorView {
  if (status === 401) return { kind: 'signed-out' }
  if (status === 422 && field) return { kind: 'field', field, message: FIELD_MESSAGES[field] }
  if (status === 403 && field) return { kind: 'field', field, message: 'profile.errWrongPassword' }
  if (status === 409) return { kind: 'field', field: 'email', message: 'signin.errEmailTaken' }
  if (status === 429) return { kind: 'form', message: 'signin.errTooMany' }
  return { kind: 'form', message: 'profile.errServer' }
}
