import { Router, type NextFunction, type Request, type Response } from 'express'
import { getUser, requireUser } from '../auth/sessionMiddleware.js'
import { getSummary } from '../db/stars.js'
import { getWeekly } from '../db/studyTime.js'
import { isTimeZone, type Week, WEEKS } from '../stars/week.js'
import { type PublicUser } from '../types/user.js'
import { LANG_ERROR, parseLang } from './shared/params.js'
import { sendError } from './shared/errors.js'

/** `/api/stars`: the student's Summer Stars and levels (docs/specs/achievements.md, "API"). */
export const starsRouter = Router()

starsRouter.use((_req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', 'no-store')
  next()
})
starsRouter.use(requireUser)

starsRouter.get('/', async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    sendError(res, 400, LANG_ERROR)
    return
  }
  res.json(await getSummary((getUser(res) as PublicUser).id, lang))
})

/** `?week=`: this week when absent; null when invalid. */
function parseWeek(value: unknown): Week | null {
  if (value === undefined) return 'this'
  return WEEKS.find((week) => week === value) ?? null
}

// One week's study time, stars and first finishes (docs/specs/mobile-achievements.md, section 6).
starsRouter.get('/weekly', async (req: Request, res: Response) => {
  const week = parseWeek(req.query.week)
  if (week === null) {
    sendError(res, 400, `week must be one of ${WEEKS.join(', ')}`)
    return
  }
  const { tz } = req.query
  if (!isTimeZone(tz)) {
    sendError(res, 400, 'tz must be an IANA time zone name, such as Europe/Paris')
    return
  }
  res.json({ data: await getWeekly((getUser(res) as PublicUser).id, week, tz) })
})
