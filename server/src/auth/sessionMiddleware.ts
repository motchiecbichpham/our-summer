import { type NextFunction, type Request, type Response } from 'express'
import { type PublicUser } from '../types/user.js'
import { userForToken } from './accounts.js'
import { cookieOptions, SESSION_COOKIE } from './sessionTokens.js'
import { sendError } from '../routes/shared/errors.js'

export function sessionToken(req: Request): string | undefined {
  const value: unknown = req.cookies?.[SESSION_COOKIE]
  return typeof value === 'string' && value ? value : undefined
}

export function getUser(res: Response): PublicUser | null {
  return (res.locals.user as PublicUser | null | undefined) ?? null
}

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

export function requireUser(_req: Request, res: Response, next: NextFunction) {
  if (!getUser(res)) {
    sendError(res, 401, 'Sign in required')
    return
  }
  next()
}

export function requireAdmin(_req: Request, res: Response, next: NextFunction) {
  const user = getUser(res)
  if (!user) {
    sendError(res, 401, 'Sign in required')
    return
  }
  if (!user.isAdmin) {
    sendError(res, 403, 'Admins only')
    return
  }
  next()
}
