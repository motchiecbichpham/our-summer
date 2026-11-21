import { type NextFunction, type Request, type Response } from 'express'
import { type PublicUser } from '../types/user.js'
import { userForToken } from './accounts.js'
import { cookieOptions, SESSION_COOKIE } from './sessionTokens.js'

/** The session token from the request cookie, if any. */
export function sessionToken(req: Request): string | undefined {
  const value: unknown = req.cookies?.[SESSION_COOKIE]
  return typeof value === 'string' && value ? value : undefined
}

/** The signed-in student set by `loadUser`, or null. */
export function getUser(res: Response): PublicUser | null {
  return (res.locals.user as PublicUser | null | undefined) ?? null
}

/**
 * Looks up the session cookie and sets `res.locals.user`. An unknown or expired cookie is cleared.
 * A database failure counts as signed out, so public pages keep working.
 */
export async function loadUser(req: Request, res: Response, next: NextFunction) {
  res.locals.user = null
  const token = sessionToken(req)
  if (!token) return next()
  try {
    const user = await userForToken(token)
    res.locals.user = user
    if (!user) res.clearCookie(SESSION_COOKIE, cookieOptions())
  } catch (err) {
    console.error('Could not load the session', err)
  }
  next()
}

/** Lets the request through only for a signed-in student. */
export function requireUser(_req: Request, res: Response, next: NextFunction) {
  if (!getUser(res)) {
    res.status(401).json({ error: 'Sign in required' })
    return
  }
  next()
}
