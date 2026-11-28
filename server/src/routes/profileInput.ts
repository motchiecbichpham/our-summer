import { type ContentLang } from '../types/lang.js'
import { type ProfileErrorField } from '../types/user.js'
import { type ProfileChanges } from '../db/users.js'
import {
  AGE_GROUP_ERROR,
  EMAIL_ERROR,
  field,
  NICKNAME_ERROR,
  normaliseEmail,
  parseAgeGroup,
  parseNickname,
  PASSWORD_ERROR,
  PASSWORD_MAX,
  validPassword,
} from './authInput.js'
import { LANG_ERROR } from './shared/params.js'

const LANGS: readonly ContentLang[] = ['en', 'fr', 'vi']

export type ProfileInputResult<T> = { ok: true; value: T } | { ok: false; field?: ProfileErrorField; error: string }

export type ProfileUpdate = ProfileChanges
export type EmailChange = { email: string; currentPassword: string }
export type PasswordChange = { currentPassword: string; newPassword: string }

const present = (body: unknown, name: string) => field(body, name) !== undefined

// The current password is only checked against the stored hash, so any non-empty string up to the max is accepted here.
function readCurrentPassword(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 && value.length <= PASSWORD_MAX ? value : null
}

export function parseProfileUpdate(body: unknown): ProfileInputResult<ProfileUpdate> {
  const value: ProfileUpdate = {}
  if (present(body, 'nickname')) {
    const nickname = parseNickname(field(body, 'nickname'))
    if (!nickname) return { ok: false, field: 'nickname', error: NICKNAME_ERROR }
    value.nickname = nickname
  }
  if (present(body, 'lang')) {
    const lang = field(body, 'lang')
    if (typeof lang !== 'string' || !(LANGS as readonly string[]).includes(lang)) {
      return { ok: false, field: 'lang', error: LANG_ERROR }
    }
    value.lang = lang as ContentLang
  }
  if (present(body, 'ageGroup')) {
    const ageGroup = parseAgeGroup(field(body, 'ageGroup'))
    if (!ageGroup) return { ok: false, field: 'ageGroup', error: AGE_GROUP_ERROR }
    value.ageGroup = ageGroup
  }
  if (value.nickname === undefined && value.lang === undefined && value.ageGroup === undefined) {
    return { ok: false, error: 'Send a nickname, a lang or an ageGroup' }
  }
  return { ok: true, value }
}

export function parseEmailChange(body: unknown): ProfileInputResult<EmailChange> {
  const email = normaliseEmail(field(body, 'email'))
  if (!email) return { ok: false, field: 'email', error: EMAIL_ERROR }
  const currentPassword = readCurrentPassword(field(body, 'currentPassword'))
  if (!currentPassword) return { ok: false, field: 'currentPassword', error: 'currentPassword is required' }
  return { ok: true, value: { email, currentPassword } }
}

export function parsePasswordChange(body: unknown): ProfileInputResult<PasswordChange> {
  const currentPassword = readCurrentPassword(field(body, 'currentPassword'))
  if (!currentPassword) return { ok: false, field: 'currentPassword', error: 'currentPassword is required' }
  const newPassword = field(body, 'newPassword')
  if (!validPassword(newPassword)) return { ok: false, field: 'password', error: PASSWORD_ERROR }
  return { ok: true, value: { currentPassword, newPassword } }
}

export function parseAccountDelete(body: unknown): ProfileInputResult<{ password: string }> {
  const password = readCurrentPassword(field(body, 'password'))
  if (!password) return { ok: false, field: 'password', error: 'password is required' }
  return { ok: true, value: { password } }
}
