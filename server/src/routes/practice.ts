import { Router, type NextFunction, type Request, type Response } from 'express'
import { getUser, requireUser } from '../auth/sessionMiddleware.js'
import { finishCase, listProgress, startCase } from '../db/progress.js'
import { type PublicUser } from '../types/user.js'
import { SLUG } from './caseStudies.js'
import { LANG_ERROR, parseLang } from './caseStudyFilters.js'

export const practiceRouter = Router()

practiceRouter.use((_req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', 'no-store')
  next()
})
practiceRouter.use(requireUser)
// Like the auth routes: another site can't send JSON without a preflight, so it can't start cases for a student.
practiceRouter.use((req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'POST' && !req.is('application/json')) {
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
