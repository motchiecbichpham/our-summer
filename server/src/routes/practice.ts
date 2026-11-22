import { Router, type NextFunction, type Request, type Response } from 'express'
import { getUser, requireUser } from '../auth/sessionMiddleware.js'
import { finishCase, listProgress, startCase } from '../db/progress.js'
import { coachMessage } from '../coach/service.js'
import { setCoachEnabled } from '../db/coach.js'
import { addTime, getSession, restartAttempt, saveBoard } from '../db/simulation.js'
import { type PublicUser } from '../types/user.js'
import { SLUG } from './caseStudies.js'
import { LANG_ERROR, parseLang } from './caseStudyFilters.js'
import { parseCoach, parseCoachSetting } from './coachInput.js'
import { parseBoard, parseTick } from './simulationInput.js'

export const practiceRouter = Router()

practiceRouter.use((_req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', 'no-store')
  next()
})
practiceRouter.use(requireUser)
// Like the auth routes: another site can't send JSON without a preflight, so it can't start cases for a student.
practiceRouter.use((req: Request, res: Response, next: NextFunction) => {
  if ((req.method === 'POST' || req.method === 'PATCH') && !req.is('application/json')) {
    res.status(415).json({ error: 'Expected application/json' })
    return
  }
  next()
})

/** `requireUser` ran first, so the student is always there. */
const student = (res: Response) => getUser(res) as PublicUser

practiceRouter.get('/', async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    res.status(400).json({ error: LANG_ERROR })
    return
  }
  try {
    res.json(await listProgress(student(res).id, lang))
  } catch (err) {
    console.error('GET /api/practice failed', err)
    res.status(500).json({ error: 'Could not load practice' })
  }
})

for (const [action, run] of [
  ['start', startCase],
  ['finish', finishCase],
] as const) {
  practiceRouter.post(`/:slug/${action}`, async (req: Request, res: Response) => {
    const slug = String(req.params.slug)
    if (!SLUG.test(slug)) {
      res.status(404).json({ error: 'Case study not found' })
      return
    }
    try {
      const progress = await run(student(res).id, slug)
      if (!progress) {
        res.status(404).json({ error: 'Case study not found' })
        return
      }
      res.json(progress)
    } catch (err) {
      console.error(`POST /api/practice/${slug}/${action} failed`, err)
      res.status(500).json({ error: 'Could not save progress' })
    }
  })
}

// ---------- The simulation (docs/specs/practice-simulation.md) ----------

const NOT_FOUND = { error: 'Case study not found' }
const NOT_STARTED = { error: 'Mission not started' }

/** Answers 404 or 409 for the shared failure kinds; returns true when it did. */
function sendFailure(res: Response, result: { kind: string }): boolean {
  if (result.kind === 'not-found') {
    res.status(404).json(NOT_FOUND)
    return true
  }
  if (result.kind === 'not-started') {
    res.status(409).json(NOT_STARTED)
    return true
  }
  return false
}

/** The slug, or null after answering 404 for a malformed one. */
function readSlug(req: Request, res: Response): string | null {
  const slug = String(req.params.slug)
  if (SLUG.test(slug)) return slug
  res.status(404).json(NOT_FOUND)
  return null
}

practiceRouter.get('/:slug/session', async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    res.status(400).json({ error: LANG_ERROR })
    return
  }
  const slug = readSlug(req, res)
  if (!slug) return
  try {
    const result = await getSession(student(res).id, slug, lang)
    if (sendFailure(res, result) || result.kind !== 'ok') return
    res.json(result.session)
  } catch (err) {
    console.error(`GET /api/practice/${slug}/session failed`, err)
    res.status(500).json({ error: 'Could not load the mission' })
  }
})

practiceRouter.post('/:slug/session/tick', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const parsed = parseTick(req.body)
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error })
    return
  }
  try {
    const result = await addTime(student(res).id, slug, parsed.value)
    if (sendFailure(res, result) || result.kind !== 'ok') return
    res.json({ activeSeconds: result.progress.activeSeconds, boardVersion: result.progress.boardVersion })
  } catch (err) {
    console.error(`POST /api/practice/${slug}/session/tick failed`, err)
    res.status(500).json({ error: 'Could not save the time' })
  }
})

practiceRouter.post('/:slug/session/board', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const parsed = parseBoard(req.body)
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error })
    return
  }
  try {
    const result = await saveBoard(student(res).id, slug, parsed.value)
    if (sendFailure(res, result)) return
    if (result.kind === 'invalid') {
      res.status(400).json({ error: result.error })
      return
    }
    if (result.kind === 'conflict') {
      res.status(409).json({ error: 'The board changed in another tab', progress: result.progress })
      return
    }
    if (result.kind === 'ok') res.json({ progress: result.progress, done: result.done })
  } catch (err) {
    console.error(`POST /api/practice/${slug}/session/board failed`, err)
    res.status(500).json({ error: 'Could not save the board' })
  }
})

practiceRouter.post('/:slug/session/restart', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  try {
    const result = await restartAttempt(student(res).id, slug)
    if (sendFailure(res, result) || result.kind !== 'ok') return
    res.json({ progress: result.progress })
  } catch (err) {
    console.error(`POST /api/practice/${slug}/session/restart failed`, err)
    res.status(500).json({ error: 'Could not start again' })
  }
})

// ---------- The coach (docs/specs/practice-coach.md) ----------

practiceRouter.patch('/settings', async (req: Request, res: Response) => {
  const parsed = parseCoachSetting(req.body)
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error })
    return
  }
  try {
    res.json({ coachEnabled: await setCoachEnabled(student(res).id, parsed.value) })
  } catch (err) {
    console.error('PATCH /api/practice/settings failed', err)
    res.status(500).json({ error: 'Could not save the setting' })
  }
})

practiceRouter.post('/:slug/coach', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const parsed = parseCoach(req.body)
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error })
    return
  }
  try {
    const result = await coachMessage(student(res).id, slug, parsed.value)
    if (sendFailure(res, result)) return
    if (result.kind === 'invalid') {
      res.status(400).json({ error: result.error })
      return
    }
    if (result.kind === 'stale') {
      res.status(409).json({ error: 'This attempt is over' })
      return
    }
    if (result.kind === 'ok') res.json(result.reply)
  } catch (err) {
    console.error(`POST /api/practice/${slug}/coach failed`, err)
    // The coach is never worth an error page: the client shows its template.
    res.json({ source: 'template' })
  }
})
