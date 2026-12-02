import { Router, type NextFunction, type Request, type Response } from 'express'
import { getUser, requireUser } from '../auth/sessionMiddleware.js'
import { addAiTime, getAiSession, restartAiLesson, runAiWhatIf, saveAiState, startLesson } from '../db/aiPractice.js'
import { type AiProgress } from '../types/aiBasics.js'
import { type PublicUser } from '../types/user.js'
import { parseAiWhatIf, parseStateSave } from './aiBasicsInput.js'
import { parseTick } from './simulationInput.js'
import { errorBody, fieldErrors, sendError, UNSUPPORTED_MEDIA_TYPE } from './shared/errors.js'
import { LANG_ERROR, parseLang, SLUG } from './shared/params.js'

/** `/api/ai-practice`: an AI lesson's activity (docs/specs/ai-basics.md, "API contracts"). Signed in only. */
export const aiPracticeRouter = Router()

const NOT_FOUND = 'Lesson not found'

aiPracticeRouter.use((_req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', 'no-store')
  next()
})
aiPracticeRouter.use(requireUser)
aiPracticeRouter.use((req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'POST' && !req.is('application/json')) {
    sendError(res, 415, UNSUPPORTED_MEDIA_TYPE)
    return
  }
  next()
})

const student = (res: Response) => (getUser(res) as PublicUser).id

type Failure = { kind: 'not-found' } | { kind: 'not-started' } | { kind: 'conflict'; progress: AiProgress }

function sendFailure(res: Response, failure: Failure): void {
  if (failure.kind === 'not-found') sendError(res, 404, NOT_FOUND)
  else if (failure.kind === 'not-started') sendError(res, 409, 'Lesson not started', [], 'not_started')
  else res.status(409).json({ ...errorBody(409, 'The lesson changed in another tab', [], 'stale_progress'), progress: failure.progress })
}

function readSlug(req: Request, res: Response): string | null {
  const slug = String(req.params.slug)
  if (SLUG.test(slug)) return slug
  sendError(res, 404, NOT_FOUND)
  return null
}

function readLang(req: Request, res: Response) {
  const lang = parseLang(req.query.lang)
  if (lang === null) sendError(res, 400, LANG_ERROR)
  return lang
}

aiPracticeRouter.post('/:slug/start', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const progress = await startLesson(student(res), slug)
  if (progress) res.json(progress)
  else sendError(res, 404, NOT_FOUND)
})

aiPracticeRouter.get('/:slug/session', async (req: Request, res: Response) => {
  const lang = readLang(req, res)
  if (!lang) return
  const slug = readSlug(req, res)
  if (!slug) return
  const result = await getAiSession(student(res), slug, lang)
  if (result.kind === 'ok') res.json(result.session)
  else sendFailure(res, result)
})

aiPracticeRouter.post('/:slug/session/tick', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const tick = parseTick(req.body)
  if (!tick.ok) {
    sendError(res, 422, tick.error, fieldErrors('seconds', tick.error))
    return
  }
  const result = await addAiTime(student(res), slug, tick.value)
  if (result.kind === 'ok') res.json({ activeSeconds: result.progress.activeSeconds, stateVersion: result.progress.stateVersion })
  else sendFailure(res, result)
})

aiPracticeRouter.post('/:slug/session/state', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  // `lang` only sets the language of the star award titles; English by default.
  const lang = readLang(req, res)
  if (!lang) return
  const body = parseStateSave(req.body)
  if (!body.ok) {
    sendError(res, 422, body.error, fieldErrors(body.field, body.error))
    return
  }
  const result = await saveAiState(student(res), slug, body.value, lang)
  if (result.kind === 'ok') {
    // `stars` only comes with the save that finished the attempt (FR-5).
    res.json({ progress: result.progress, done: result.done, ...(result.stars ? { stars: result.stars } : {}) })
  } else if (result.kind === 'invalid') sendError(res, 422, result.error, fieldErrors('state', result.error))
  else sendFailure(res, result)
})

aiPracticeRouter.post('/:slug/session/restart', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const result = await restartAiLesson(student(res), slug)
  if (result.kind === 'ok') res.json({ progress: result.progress })
  else sendFailure(res, result)
})

aiPracticeRouter.post('/:slug/what-ifs/:id', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const lang = readLang(req, res)
  if (!lang) return
  const id = String(req.params.id)
  if (!SLUG.test(id)) {
    sendError(res, 404, 'What if not found')
    return
  }
  const body = parseAiWhatIf(req.body)
  if (!body.ok) {
    sendError(res, 422, body.error, fieldErrors(body.field, body.error))
    return
  }
  const run = await runAiWhatIf(student(res), slug, id, body.value.guessOptionId, lang)
  if (run.kind === 'ok') res.json(run.result)
  else if (run.kind === 'not-found') sendError(res, 404, 'What if not found')
  else if (run.kind === 'not-finished') sendError(res, 409, 'Finish the lesson first')
  else sendError(res, 422, run.message, fieldErrors('guessOptionId', run.message))
})
