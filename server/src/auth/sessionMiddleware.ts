import { type NextFunction, type Request, type Response } from 'express'
import { type PublicUser } from '../types/user.js'
import { userForToken } from './accounts.js'
import { cookieOptions, SESSION_COOKIE } from './sessionTokens.js'
import { sendError } from '../routes/shared/errors.js'

export const SESSION_TRANSPORT_HEADER = 'x-session-transport'

export type AuthVia = 'cookie' | 'bearer'

const BEARER_HEADER = /^bearer ([^\s]+)$/i

function bearerToken(req: Request): string | undefined {
  return BEARER_HEADER.exec(req.get('authorization') ?? '')?.[1]
}

function cookieToken(req: Request): string | undefined {
  const value: unknown = req.cookies?.[SESSION_COOKIE]
  return typeof value === 'string' && value ? value : undefined
}

/** The bearer token wins over the cookie; a malformed Authorization header counts as absent. */
export function sessionToken(req: Request): string | undefined {
  return bearerToken(req) ?? cookieToken(req)
}

export function getUser(res: Response): PublicUser | null {
  return (res.locals.user as PublicUser | null | undefined) ?? null
}

/** How the request signed in; null when there is no valid user. */
export function authVia(res: Response): AuthVia | null {
  return (res.locals.authVia as AuthVia | null | undefined) ?? null
}

export async function loadUser(req: Request, res: Response, next: NextFunction) {
  res.locals.user = null
  res.locals.authVia = null
  const bearer = bearerToken(req)
  const token = bearer ?? cookieToken(req)
  if (!token) return next()
  try {
    const user = await userForToken(token)
    res.locals.user = user
    if (user) res.locals.authVia = bearer ? 'bearer' : 'cookie'
    else if (!bearer) res.clearCookie(SESSION_COOKIE, cookieOptions())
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
  if (authVia(res) === 'bearer') {
    sendError(res, 403, 'Admin tools are only on the web')
    return
  }
  next()
}
