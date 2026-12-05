import { Router, type NextFunction, type Request, type Response } from 'express'
import { getUser, requireUser } from '../auth/sessionMiddleware.js'
import { suggest } from '../home/suggest.js'
import { type HomeResponse } from '../types/home.js'
import { type PublicUser } from '../types/user.js'
import { LANG_ERROR, parseLang } from './shared/params.js'
import { sendError } from './shared/errors.js'

/** `/api/home`: the signed-in student's age range and one suggestion (docs/specs/home-onboarding.md). */
export const homeRouter = Router()

homeRouter.use((_req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', 'no-store')
  next()
})
homeRouter.use(requireUser)

homeRouter.get('/', async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    sendError(res, 400, LANG_ERROR)
    return
  }
  const user = getUser(res) as PublicUser
  const suggestion = user.ageGroup ? await suggest(user.id, user.ageGroup, lang) : null
  res.json({ ageGroup: user.ageGroup, suggestion } satisfies HomeResponse)
})
