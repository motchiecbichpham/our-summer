import { deleteOtherSessions } from '../db/sessions.js'
import {
  deleteUser,
  findPasswordHash,
  findProfile,
  isUniqueViolation,
  markTourDone,
  updateEmail,
  updateProfileFields,
  type ProfileChanges,
  updatePasswordHash,
} from '../db/users.js'
import { type Profile, type ProfileErrorField, type PublicUser } from '../types/user.js'
import { hashPassword, verifyPassword } from './passwords.js'
import { clear, hit, retryAfter } from './rateLimit.js'
import { hashToken } from './sessionTokens.js'

export type ProfileFailure = {
  ok: false
  status: 403 | 404 | 409 | 429
  error: string
  field?: ProfileErrorField
  retryAfter?: number
}
export type ProfileResult<T> = { ok: true; value: T } | ProfileFailure

const TOO_MANY = 'Too many attempts. Try again later.'
const NOT_FOUND: ProfileFailure = { ok: false, status: 404, error: 'Account not found' }

const found = (profile: Profile | null): ProfileResult<Profile> => (profile ? { ok: true, value: profile } : NOT_FOUND)

// A wrong current password counts as a failed sign-in for this user's email, so the
// profile can't be used to guess a password faster than the sign-in form allows.
async function checkPassword(
  user: PublicUser,
  password: string,
  field: ProfileErrorField,
  error: string,
): Promise<ProfileFailure | null> {
  const wait = retryAfter('signInEmail', user.email)
  if (wait) return { ok: false, status: 429, error: TOO_MANY, retryAfter: wait }
  const hash = await findPasswordHash(user.id)
  if (!hash) return NOT_FOUND
  if (!(await verifyPassword(password, hash))) {
    hit('signInEmail', user.email)
    return { ok: false, status: 403, error, field }
  }
  clear('signInEmail', user.email)
  return null
}

const WRONG_CURRENT = 'Current password is wrong'

export async function getProfile(user: PublicUser): Promise<ProfileResult<Profile>> {
  return found(await findProfile(user.id))
}

export async function updateProfile(
  user: PublicUser,
  changes: ProfileChanges,
): Promise<ProfileResult<Profile>> {
  return found(await updateProfileFields(user.id, changes))
}

export async function finishTour(user: PublicUser): Promise<ProfileResult<Profile>> {
  return found(await markTourDone(user.id))
}

export async function changeEmail(
  user: PublicUser,
  input: { email: string; currentPassword: string },
): Promise<ProfileResult<Profile>> {
  const failure = await checkPassword(user, input.currentPassword, 'currentPassword', WRONG_CURRENT)
  if (failure) return failure
  if (input.email === user.email) return getProfile(user)
  try {
    return found(await updateEmail(user.id, input.email))
  } catch (err) {
    if (isUniqueViolation(err)) return { ok: false, status: 409, error: 'Email already registered', field: 'email' }
    throw err
  }
}

export async function changePassword(
  user: PublicUser,
  input: { currentPassword: string; newPassword: string },
  currentToken: string | undefined,
): Promise<ProfileResult<Profile>> {
  const failure = await checkPassword(user, input.currentPassword, 'currentPassword', WRONG_CURRENT)
  if (failure) return failure
  const profile = await updatePasswordHash(user.id, await hashPassword(input.newPassword))
  await deleteOtherSessions(user.id, currentToken ? hashToken(currentToken) : null)
  return found(profile)
}

export async function deleteAccount(user: PublicUser, password: string): Promise<ProfileResult<null>> {
  const failure = await checkPassword(user, password, 'password', 'Password is wrong')
  if (failure) return failure
  await deleteUser(user.id)
  return { ok: true, value: null }
}
