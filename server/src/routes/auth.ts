import { Router, type NextFunction, type Request, type Response } from 'express'
import { signIn, signOut, signUp, type AccountResult } from '../auth/accounts.js'
import { getUser, SESSION_TRANSPORT_HEADER, sessionToken } from '../auth/sessionMiddleware.js'
import { cookieOptions, SESSION_COOKIE, SESSION_MS } from '../auth/sessionTokens.js'
import { type AuthResponse } from '../types/user.js'
import { parseSignIn, parseSignUp } from './authInput.js'
import { fieldErrors, sendError } from './shared/errors.js'

export const authRouter = Router()

authRouter.use((req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', 'no-store')
  if (req.method === 'POST' && !req.is('application/json')) {
    sendError(res, 415, 'Expected application/json')
    return
  }
  next()
})

const clientIp = (req: Request) => req.ip ?? 'unknown'

type Transport = 'cookie' | 'bearer'

const transportOf = (req: Request): Transport =>
  req.get(SESSION_TRANSPORT_HEADER)?.trim().toLowerCase() === 'bearer' ? 'bearer' : 'cookie'

function respond(res: Response, result: AccountResult, successStatus: 200 | 201, transport: Transport) {
  if (result.ok) {
    if (transport === 'bearer') {
      res.status(successStatus).json({ user: result.user, token: result.token } satisfies AuthResponse)
      return
    }
    res.cookie(SESSION_COOKIE, result.token, { ...cookieOptions(), maxAge: SESSION_MS })
    res.status(successStatus).json({ user: result.user })
    return
  }
  if (result.retryAfter) res.set('Retry-After', String(result.retryAfter))
  sendError(res, result.status, result.error, fieldErrors(result.field, result.error, result.status))
}

authRouter.post('/sign-up', async (req: Request, res: Response) => {
  const input = parseSignUp(req.body)
  if (!input.ok) {
    sendError(res, 422, input.error, fieldErrors(input.field, input.error))
    return
  }
  try {
    respond(res, await signUp(input.value, clientIp(req)), 201, transportOf(req))
  } catch (err) {
    console.error('POST /api/auth/sign-up failed', err)
    sendError(res, 500, 'Could not create the account')
  }
})

authRouter.post('/sign-in', async (req: Request, res: Response) => {
  try {
    respond(res, await signIn(parseSignIn(req.body), clientIp(req), sessionToken(req)), 200, transportOf(req))
  } catch (err) {
    console.error('POST /api/auth/sign-in failed', err)
    sendError(res, 500, 'Could not sign in')
  }
})

authRouter.post('/sign-out', async (req: Request, res: Response) => {
  try {
    await signOut(sessionToken(req))
  } catch (err) {
    console.error('POST /api/auth/sign-out failed', err)
  }
  res.clearCookie(SESSION_COOKIE, cookieOptions())
  res.status(204).end()
})

authRouter.get('/me', (_req: Request, res: Response) => {
  res.json({ user: getUser(res) })
})
