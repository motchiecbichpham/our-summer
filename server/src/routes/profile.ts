import { Router, type NextFunction, type Request, type Response } from 'express'
import {
  changeEmail,
  changePassword,
  deleteAccount,
  finishTour,
  getProfile,
  updateProfile,
  type ProfileResult,
} from '../auth/profile.js'
import { getUser, requireUser, sessionToken } from '../auth/sessionMiddleware.js'
import { cookieOptions, SESSION_COOKIE } from '../auth/sessionTokens.js'
import { type Profile, type ProfileErrorBody, type PublicUser } from '../types/user.js'
import {
  parseAccountDelete,
  parseEmailChange,
  parsePasswordChange,
  parseProfileUpdate,
  type ProfileInputResult,
} from './profileInput.js'

export const profileRouter = Router()

profileRouter.use((_req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', 'no-store')
  next()
})
profileRouter.use(requireUser)
profileRouter.use((req: Request, res: Response, next: NextFunction) => {
  if ((req.method === 'POST' || req.method === 'PATCH') && !req.is('application/json')) {
    res.status(415).json({ error: 'Expected application/json' } satisfies ProfileErrorBody)
    return
  }
  next()
})

// requireUser has run, so the user is always set here.
const currentUser = (res: Response): PublicUser => getUser(res) as PublicUser

function sendFailure(res: Response, failure: Exclude<ProfileResult<unknown>, { ok: true }>) {
  if (failure.retryAfter) res.set('Retry-After', String(failure.retryAfter))
  const body: ProfileErrorBody = { error: failure.error }
  if (failure.field) body.field = failure.field
  res.status(failure.status).json(body)
}

function badInput(res: Response, input: Exclude<ProfileInputResult<unknown>, { ok: true }>) {
  const body: ProfileErrorBody = { error: input.error }
  if (input.field) body.field = input.field
  res.status(400).json(body)
}

function sendProfile(res: Response, result: ProfileResult<Profile>) {
  if (result.ok) res.json({ profile: result.value } satisfies { profile: Profile })
  else sendFailure(res, result)
}

function handle(label: string, run: (req: Request, res: Response) => Promise<void>) {
  return async (req: Request, res: Response) => {
    try {
      await run(req, res)
    } catch (err) {
      console.error(`${label} failed`, err)
      res.status(500).json({ error: 'Could not update the profile' } satisfies ProfileErrorBody)
    }
  }
}

profileRouter.get(
  '/',
  handle('GET /api/profile', async (_req, res) => {
    sendProfile(res, await getProfile(currentUser(res)))
  }),
)

profileRouter.patch(
  '/',
  handle('PATCH /api/profile', async (req, res) => {
    const input = parseProfileUpdate(req.body)
    if (!input.ok) return badInput(res, input)
    sendProfile(res, await updateProfile(currentUser(res), input.value))
  }),
)

// The product tour ended (finished or skipped): docs/specs/product-tour.md, "Remembering it's done".
profileRouter.post(
  '/tour',
  handle('POST /api/profile/tour', async (_req, res) => {
    sendProfile(res, await finishTour(currentUser(res)))
  }),
)

profileRouter.post(
  '/email',
  handle('POST /api/profile/email', async (req, res) => {
    const input = parseEmailChange(req.body)
    if (!input.ok) return badInput(res, input)
    sendProfile(res, await changeEmail(currentUser(res), input.value))
  }),
)

profileRouter.post(
  '/password',
  handle('POST /api/profile/password', async (req, res) => {
    const input = parsePasswordChange(req.body)
    if (!input.ok) return badInput(res, input)
    sendProfile(res, await changePassword(currentUser(res), input.value, sessionToken(req)))
  }),
)

profileRouter.post(
  '/delete',
  handle('POST /api/profile/delete', async (req, res) => {
    const input = parseAccountDelete(req.body)
    if (!input.ok) return badInput(res, input)
    const result = await deleteAccount(currentUser(res), input.value.password)
    if (!result.ok) return sendFailure(res, result)
    res.clearCookie(SESSION_COOKIE, cookieOptions())
    res.status(204).end()
  }),
)
