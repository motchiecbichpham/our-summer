import { Router, type NextFunction, type Request, type Response } from 'express'
import { getUser, requireUser } from '../auth/sessionMiddleware.js'
import { getSummary } from '../db/stars.js'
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
