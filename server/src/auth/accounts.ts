import { deleteExpiredSessions, deleteSession, findUserBySessionHash, insertSession } from '../db/sessions.js'
import { findUserForSignIn, insertUser, isUniqueViolation, touchLastSignIn } from '../db/users.js'
import { type ContentLang } from '../types/caseStudy.js'
import { type AuthErrorField, type PublicUser } from '../types/user.js'
import { hashPassword, verifyAgainstDummy, verifyPassword } from './passwords.js'
import { clear, hit, retryAfter } from './rateLimit.js'
import { hashToken, newToken, SESSION_MS } from './sessionTokens.js'

/** Validated input (see routes/authInput.ts): email trimmed and lower-cased, nickname trimmed. */
export type SignUpInput = { nickname: string; email: string; password: string; lang: ContentLang }
export type SignInInput = { email: string; password: string }

export type AccountFailure = {
  ok: false
  status: 401 | 409 | 429
  error: string
  field?: AuthErrorField
  retryAfter?: number
}
export type AccountResult = { ok: true; user: PublicUser; token: string } | AccountFailure

export const WRONG_CREDENTIALS = 'Email or password is wrong'
const TOO_MANY = 'Too many attempts. Try again later.'

const tooMany = (seconds: number): AccountFailure => ({ ok: false, status: 429, error: TOO_MANY, retryAfter: seconds })

async function startSession(user: PublicUser): Promise<AccountResult> {
  const token = newToken()
  await deleteExpiredSessions()
  await insertSession(hashToken(token), user.id, new Date(Date.now() + SESSION_MS))
  return { ok: true, user, token }
}

/** Creates the account and signs the student in. */
export async function signUp(input: SignUpInput, ip: string): Promise<AccountResult> {
  const wait = retryAfter('signUpIp', ip)
  if (wait) return tooMany(wait)
  hit('signUpIp', ip)

  const passwordHash = await hashPassword(input.password)
  let user: PublicUser
  try {
    user = await insertUser({ nickname: input.nickname, email: input.email, passwordHash, lang: input.lang })
  } catch (err) {
    if (isUniqueViolation(err)) {
      return { ok: false, status: 409, error: 'Email already registered', field: 'email' }
    }
    throw err
  }
  return startSession(user)
}

/**
 * Checks the email and password and starts a new session. `input` is null when the body was
 * malformed, which gets the same answer as a wrong password. `currentToken` (an existing cookie)
 * is ended first.
 */
export async function signIn(input: SignInInput | null, ip: string, currentToken?: string): Promise<AccountResult> {
  const wait = Math.max(retryAfter('signInIp', ip), input ? retryAfter('signInEmail', input.email) : 0)
  if (wait) return tooMany(wait)

  const fail = (): AccountFailure => {
    hit('signInIp', ip)
    if (input) hit('signInEmail', input.email)
    return { ok: false, status: 401, error: WRONG_CREDENTIALS }
  }
  if (!input) return fail()

  const found = await findUserForSignIn(input.email)
  if (!found) {
    await verifyAgainstDummy(input.password)
    return fail()
  }
  if (!(await verifyPassword(input.password, found.passwordHash))) return fail()

  clear('signInEmail', input.email)
  if (currentToken) await deleteSession(hashToken(currentToken))
  await touchLastSignIn(found.user.id)
  return startSession(found.user)
}

/** Ends the session of this token, if there is one. */
export async function signOut(token: string | undefined): Promise<void> {
  if (token) await deleteSession(hashToken(token))
}

/** The student signed in with this token, or null. */
export async function userForToken(token: string | undefined): Promise<PublicUser | null> {
  return token ? findUserBySessionHash(hashToken(token)) : null
}
