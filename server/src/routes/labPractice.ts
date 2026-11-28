import { Router, type NextFunction, type Request, type Response } from 'express'
import { getUser, requireUser } from '../auth/sessionMiddleware.js'
import {
  addLabTime,
  finishExperiment,
  getLabSession,
  restartLab,
  saveBench,
  startExperiment,
} from '../db/labPractice.js'
import { type ContentLang } from '../types/lang.js'
import { type LabProgress } from '../types/labPractice.js'
import { type PublicUser } from '../types/user.js'
import { parseBench } from './labPracticeInput.js'
import { LANG_ERROR, parseLang, SLUG } from './shared/params.js'
import { parseTick } from './simulationInput.js'

/** `/api/lab-practice`: the virtual lab (docs/specs/experiment-practice.md, "API"). */
export const labPracticeRouter = Router()

labPracticeRouter.use((_req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', 'no-store')
  next()
})
labPracticeRouter.use(requireUser)
labPracticeRouter.use((req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'POST' && !req.is('application/json')) {
    res.status(415).json({ error: 'Expected application/json' })
    return
  }
  next()
})

const student = (res: Response) => getUser(res) as PublicUser

const NOT_FOUND = { error: 'Experiment not found' }

type Failure =
  | { kind: 'not-found' }
  | { kind: 'not-started' }
  | { kind: 'invalid'; error: string }
  | { kind: 'conflict'; progress: LabProgress }

function sendFailure(res: Response, failure: Failure): void {
  switch (failure.kind) {
    case 'not-found':
      res.status(404).json(NOT_FOUND)
      return
    case 'not-started':
      res.status(409).json({ error: 'Experiment not started' })
      return
    case 'invalid':
      res.status(400).json({ error: failure.error })
      return
    case 'conflict':
      res.status(409).json({ error: 'The bench changed in another tab', progress: failure.progress })
      return
  }
}

function readSlug(req: Request, res: Response): string | null {
  const slug = String(req.params.slug)
  if (SLUG.test(slug)) return slug
  res.status(404).json(NOT_FOUND)
  return null
}

function readLang(req: Request, res: Response): ContentLang | null {
  const lang = parseLang(req.query.lang)
  if (lang === null) res.status(400).json({ error: LANG_ERROR })
  return lang
}

function readBody<T>(res: Response, parsed: { ok: true; value: T } | { ok: false; error: string }): T | null {
  if (parsed.ok) return parsed.value
  res.status(400).json({ error: parsed.error })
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
