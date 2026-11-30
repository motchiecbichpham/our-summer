import { Router, type NextFunction, type Request, type Response } from 'express'
import { getUser, requireUser } from '../auth/sessionMiddleware.js'
import {
  addLabTime,
  finishExperiment,
  getLabSession,
  loadRules,
  restartLab,
  saveBench,
  startExperiment,
} from '../db/labPractice.js'
import { runWhatIf } from '../db/learning.js'
import { type ContentLang } from '../types/lang.js'
import { type LabProgress } from '../types/labPractice.js'
import { type PublicUser } from '../types/user.js'
import { parseBench } from './labPracticeInput.js'
import { parseWhatIf } from './learningInput.js'
import { LANG_ERROR, parseLang, SLUG } from './shared/params.js'
import { parseTick } from './simulationInput.js'
import { errorBody, fieldErrors, sendError } from './shared/errors.js'

/** `/api/lab-practice`: the virtual lab (docs/specs/experiment-practice.md, "API"). */
export const labPracticeRouter = Router()

labPracticeRouter.use((_req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', 'no-store')
  next()
})
labPracticeRouter.use(requireUser)
labPracticeRouter.use((req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'POST' && !req.is('application/json')) {
    sendError(res, 415, 'Expected application/json')
    return
  }
  next()
})

const student = (res: Response) => getUser(res) as PublicUser

const NOT_FOUND = 'Experiment not found'

type Failure =
  | { kind: 'not-found' }
  | { kind: 'not-started' }
  | { kind: 'invalid'; error: string }
  | { kind: 'conflict'; progress: LabProgress }

function sendFailure(res: Response, failure: Failure): void {
  switch (failure.kind) {
    case 'not-found':
      sendError(res, 404, NOT_FOUND)
      return
    case 'not-started':
      sendError(res, 409, 'Experiment not started', [], 'not_started')
      return
    case 'invalid':
      sendError(res, 422, failure.error)
      return
    case 'conflict':
      res.status(409).json({ ...errorBody(409, 'The bench changed in another tab', [], 'stale_progress'), progress: failure.progress })
      return
  }
}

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

for (const [action, run] of [
  ['start', startExperiment],
  ['finish', finishExperiment],
] as const) {
  labPracticeRouter.post(`/:slug/${action}`, async (req: Request, res: Response) => {
    const slug = readSlug(req, res)
    if (!slug) return
    const progress = await run(student(res).id, slug)
    if (progress) res.json(progress)
    else sendFailure(res, { kind: 'not-found' })
  })
}

labPracticeRouter.get('/:slug/session', async (req: Request, res: Response) => {
  const lang = readLang(req, res)
  if (!lang) return
  const slug = readSlug(req, res)
  if (!slug) return
  const result = await getLabSession(student(res).id, slug, lang)
  if (result.kind === 'ok') res.json(result.session)
  else sendFailure(res, result)
})

labPracticeRouter.post('/:slug/session/tick', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const tick = readBody(res, parseTick(req.body))
  if (tick === null) return
  const result = await addLabTime(student(res).id, slug, tick)
  if (result.kind === 'ok') {
    res.json({ activeSeconds: result.progress.activeSeconds, benchVersion: result.progress.benchVersion })
  } else sendFailure(res, result)
})

labPracticeRouter.post('/:slug/session/bench', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const bench = readBody(res, parseBench(req.body))
  if (bench === null) return
  // `lang` only sets the language of the star award titles; English by default.
  const lang = readLang(req, res)
  if (!lang) return
  const result = await saveBench(student(res).id, slug, bench, lang)
  if (result.kind === 'ok') {
    // `stars` only comes with the save that finished the attempt (docs/specs/achievements.md).
    res.json({ progress: result.progress, done: result.done, ...(result.stars ? { stars: result.stars } : {}) })
  }
  else sendFailure(res, result)
})

labPracticeRouter.post('/:slug/session/restart', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const result = await restartLab(student(res).id, slug)
  if (result.kind === 'ok') res.json({ progress: result.progress })
  else sendFailure(res, result)
})

// A finished What if (docs/specs/lab-learning-loop.md): the bench is checked on the changed rules, nothing else moves.
labPracticeRouter.post('/:slug/what-ifs/:id', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const lang = readLang(req, res)
  if (!lang) return
  const id = String(req.params.id)
  if (!SLUG.test(id)) {
    sendError(res, 404, 'What if not found')
    return
  }
  const body = parseWhatIf(req.body)
  if (!body.ok) {
    sendError(res, 422, body.error, fieldErrors(body.field, body.error))
    return
  }
  const run = await runWhatIf(student(res).id, slug, id, body.value.guessOptionId, body.value.bench, loadRules, lang)
  if (run.kind === 'ok') res.json(run.result)
  else if (run.kind === 'not-found') sendError(res, 404, 'What if not found')
  else if (run.kind === 'not-finished') sendError(res, 409, 'Finish the experiment first')
  else sendError(res, 422, run.message, fieldErrors(run.field, run.message))
})
