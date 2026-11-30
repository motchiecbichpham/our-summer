import { Router, type NextFunction, type Request, type Response } from 'express'
import { getUser, requireUser } from '../auth/sessionMiddleware.js'
import { finishCase, listProgress, startCase } from '../db/progress.js'
import { coachMessage } from '../coach/service.js'
import { setCoachEnabled } from '../db/coach.js'
import { addTime, getSession, restartAttempt, saveBoard } from '../db/simulation.js'
import { type ContentLang } from '../types/lang.js'
import { type SessionProgress } from '../types/simulation.js'
import { type PublicUser } from '../types/user.js'
import { LANG_ERROR, parseLang, SLUG } from './shared/params.js'
import { parseCoach, parseCoachSetting } from './coachInput.js'
import { parseBoard, parseTick } from './simulationInput.js'
import { errorBody, sendError } from './shared/errors.js'

export const practiceRouter = Router()

practiceRouter.use((_req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', 'no-store')
  next()
})
practiceRouter.use(requireUser)
practiceRouter.use((req: Request, res: Response, next: NextFunction) => {
  if ((req.method === 'POST' || req.method === 'PATCH') && !req.is('application/json')) {
    sendError(res, 415, 'Expected application/json')
    return
  }
  next()
})

const student = (res: Response) => getUser(res) as PublicUser

type Failure =
  | { kind: 'not-found' }
  | { kind: 'not-started' }
  | { kind: 'invalid'; error: string }
  | { kind: 'stale' }
  | { kind: 'conflict'; progress: SessionProgress }

/** Maps every non-ok result kind to its status. Unexpected throws go to the JSON error handler in `app.ts`. */
function sendFailure(res: Response, failure: Failure): void {
  switch (failure.kind) {
    case 'not-found':
      sendError(res, 404, NOT_FOUND)
      return
    case 'not-started':
      sendError(res, 409, 'Mission not started', [], 'not_started')
      return
    case 'invalid':
      sendError(res, 422, failure.error)
      return
    case 'stale':
      sendError(res, 409, 'This attempt is over', [], 'attempt_over')
      return
    case 'conflict':
      res.status(409).json({ ...errorBody(409, 'The board changed in another tab', [], 'stale_progress'), progress: failure.progress })
      return
  }
}

const NOT_FOUND = 'Case study not found'

function readSlug(req: Request, res: Response): string | null {
  const slug = String(req.params.slug)
  if (SLUG.test(slug)) return slug
  sendError(res, 404, NOT_FOUND)
  return null
}

function readLang(req: Request, res: Response): ContentLang | null {
  const lang = parseLang(req.query.lang)
  if (lang === null) sendError(res, 400, LANG_ERROR)
  return lang
}

function readBody<T>(res: Response, parsed: { ok: true; value: T } | { ok: false; error: string }): T | null {
  if (parsed.ok) return parsed.value
  sendError(res, 422, parsed.error)
  return null
}

practiceRouter.get('/', async (req: Request, res: Response) => {
  const lang = readLang(req, res)
  if (!lang) return
  res.json(await listProgress(student(res).id, lang))
})

for (const [action, run] of [
  ['start', startCase],
  ['finish', finishCase],
] as const) {
  practiceRouter.post(`/:slug/${action}`, async (req: Request, res: Response) => {
    const slug = readSlug(req, res)
    if (!slug) return
    const progress = await run(student(res).id, slug)
    if (progress) res.json(progress)
    else sendFailure(res, { kind: 'not-found' })
  })
}

practiceRouter.get('/:slug/session', async (req: Request, res: Response) => {
  const lang = readLang(req, res)
  if (!lang) return
  const slug = readSlug(req, res)
  if (!slug) return
  const result = await getSession(student(res).id, slug, lang)
  if (result.kind === 'ok') res.json(result.session)
  else sendFailure(res, result)
})

practiceRouter.post('/:slug/session/tick', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const tick = readBody(res, parseTick(req.body))
  if (tick === null) return
  const result = await addTime(student(res).id, slug, tick)
  if (result.kind === 'ok') {
    res.json({ activeSeconds: result.progress.activeSeconds, boardVersion: result.progress.boardVersion })
  } else sendFailure(res, result)
})

practiceRouter.post('/:slug/session/board', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const board = readBody(res, parseBoard(req.body))
  if (board === null) return
  // `lang` only sets the language of the star award titles; English by default.
  const lang = readLang(req, res)
  if (!lang) return
  const result = await saveBoard(student(res).id, slug, board, lang)
  if (result.kind === 'ok') {
    // `stars` only comes with the save that finished the attempt (docs/specs/achievements.md).
    res.json({ progress: result.progress, done: result.done, ...(result.stars ? { stars: result.stars } : {}) })
  }
  else sendFailure(res, result)
})

practiceRouter.post('/:slug/session/restart', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const result = await restartAttempt(student(res).id, slug)
  if (result.kind === 'ok') res.json({ progress: result.progress })
  else sendFailure(res, result)
})

practiceRouter.patch('/settings', async (req: Request, res: Response) => {
  const enabled = readBody(res, parseCoachSetting(req.body))
  if (enabled === null) return
  res.json({ coachEnabled: await setCoachEnabled(student(res).id, enabled) })
})

practiceRouter.post('/:slug/coach', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const request = readBody(res, parseCoach(req.body))
  if (request === null) return
  try {
    const result = await coachMessage(student(res).id, slug, request)
    if (result.kind === 'ok') res.json(result.reply)
    else sendFailure(res, result)
  } catch (err) {
    // The coach never fails the mission: any error falls back to the template on the client.
    console.error(`POST /api/practice/${slug}/coach failed`, err)
    res.json({ source: 'template' })
  }
})
