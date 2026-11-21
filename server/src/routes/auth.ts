import { Router, type NextFunction, type Request, type Response } from 'express'
import { signIn, signOut, signUp, type AccountResult } from '../auth/accounts.js'
import { getUser, sessionToken } from '../auth/sessionMiddleware.js'
import { cookieOptions, SESSION_COOKIE, SESSION_MS } from '../auth/sessionTokens.js'
import { type AuthErrorBody, type PublicUser } from '../types/user.js'
import { parseSignIn, parseSignUp } from './authInput.js'

export const authRouter = Router()

authRouter.use((req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', 'no-store')
  // A form on another site can't send JSON without a preflight, so this blocks cross-site sign-ins.
  if (req.method === 'POST' && !req.is('application/json')) {
    res.status(415).json({ error: 'Expected application/json' } satisfies AuthErrorBody)
    return
  }
  next()
})

const clientIp = (req: Request) => req.ip ?? 'unknown'

/** Sets the cookie and sends the user, or sends the failure. */
function respond(res: Response, result: AccountResult, successStatus: 200 | 201) {
  if (result.ok) {
    res.cookie(SESSION_COOKIE, result.token, { ...cookieOptions(), maxAge: SESSION_MS })
    res.status(successStatus).json({ user: result.user } satisfies { user: PublicUser })
    return
  }
  if (result.retryAfter) res.set('Retry-After', String(result.retryAfter))
  const body: AuthErrorBody = { error: result.error }
  if (result.field) body.field = result.field
  res.status(result.status).json(body)
}

authRouter.post('/sign-up', async (req: Request, res: Response) => {
  const input = parseSignUp(req.body)
  if (!input.ok) {
    res.status(400).json({ error: input.error, field: input.field } satisfies AuthErrorBody)
    return
  }
  try {
    respond(res, await signUp(input.value, clientIp(req)), 201)
  } catch (err) {
    console.error('POST /api/auth/sign-up failed', err)
    res.status(500).json({ error: 'Could not create the account' } satisfies AuthErrorBody)
  }
})

authRouter.post('/sign-in', async (req: Request, res: Response) => {
  try {
    respond(res, await signIn(parseSignIn(req.body), clientIp(req), sessionToken(req)), 200)
  } catch (err) {
    console.error('POST /api/auth/sign-in failed', err)
    res.status(500).json({ error: 'Could not sign in' } satisfies AuthErrorBody)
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
