import { Router, type NextFunction, type Request, type Response } from 'express'
import { getUser, requireUser } from '../auth/sessionMiddleware.js'
import { getPublishedExperiment, listPublishedExperiments } from '../db/experiments.js'
import { checkRecall, savePrediction } from '../db/learning.js'
import { type PublicUser } from '../types/user.js'
import { parsePrediction, parseRecall } from './learningInput.js'
import { getExperimentCover } from '../db/images.js'
import { parseExperimentFilters } from './experimentFilters.js'
import { LANG_ERROR, parseLang, SLUG } from './shared/params.js'
import { parsePagination } from './shared/pagination.js'
import { sendImage } from './shared/sendImage.js'
import { fieldErrors, sendError, UNSUPPORTED_MEDIA_TYPE } from './shared/errors.js'

export const experimentsRouter = Router()

experimentsRouter.get('/', async (req: Request, res: Response) => {
  const pagination = parsePagination(req.query)
  if (!pagination.ok) {
    sendError(res, 400, pagination.error)
    return
  }
  const parsed = parseExperimentFilters(req.query)
  if (!parsed.ok) {
    sendError(res, 400, parsed.error)
    return
  }

  try {
    res.json(await listPublishedExperiments(parsed.filters, pagination.page, pagination.pageSize))
  } catch (err) {
    console.error('GET /api/experiments failed', err)
    sendError(res, 500, 'Could not load experiments')
  }
})

experimentsRouter.get('/:slug', async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    sendError(res, 400, LANG_ERROR)
    return
  }
  const slug = String(req.params.slug)
  if (!SLUG.test(slug)) {
    sendError(res, 404, 'Experiment not found')
    return
  }

  try {
    const experiment = await getPublishedExperiment(slug, lang, getUser(res)?.id ?? null)
    if (!experiment) {
      sendError(res, 404, 'Experiment not found')
      return
    }
    res.json(experiment)
  } catch (err) {
    console.error(`GET /api/experiments/${slug} failed`, err)
    sendError(res, 500, 'Could not load the experiment')
  }
})

experimentsRouter.get('/:slug/images/cover', async (req: Request, res: Response) => {
  const slug = String(req.params.slug)
  if (!SLUG.test(slug)) {
    sendError(res, 404, 'Image not found')
    return
  }

  try {
    const image = await getExperimentCover(slug)
    if (!image) {
      sendError(res, 404, 'Image not found')
      return
    }
    sendImage(req, res, image)
  } catch (err) {
    console.error(`GET /api/experiments/${slug}/images/cover failed`, err)
    sendError(res, 500, 'Could not load the image')
  }
})

// --- The lab learning loop (docs/specs/lab-learning-loop.md, "API contracts") ---

const NOT_FOUND = 'Experiment not found'

/** Signed in, JSON body, a slug and a language: what the learning posts need. */
const learningPost = [
  requireUser,
  (req: Request, res: Response, next: NextFunction) => {
    res.set('Cache-Control', 'no-store')
    if (!req.is('application/json')) {
      sendError(res, 415, UNSUPPORTED_MEDIA_TYPE)
      return
    }
    next()
  },
]

function readTarget(req: Request, res: Response) {
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    sendError(res, 400, LANG_ERROR)
    return null
  }
  const slug = String(req.params.slug)
  if (!SLUG.test(slug)) {
    sendError(res, 404, NOT_FOUND)
    return null
  }
  return { lang, slug, userId: (getUser(res) as PublicUser).id }
}

experimentsRouter.post('/:slug/prediction', ...learningPost, async (req: Request, res: Response) => {
  const target = readTarget(req, res)
  if (!target) return
  const body = parsePrediction(req.body)
  if (!body.ok) {
    sendError(res, 422, body.error, fieldErrors(body.field, body.error))
    return
  }
  const saved = await savePrediction(target.userId, target.slug, body.value.optionId, body.value.attempt, target.lang)
  if (saved.kind === 'ok') res.json(saved.result)
  else if (saved.kind === 'not-found') sendError(res, 404, NOT_FOUND)
  else sendError(res, 422, saved.message, fieldErrors(saved.field, saved.message))
})

experimentsRouter.post('/:slug/recall', ...learningPost, async (req: Request, res: Response) => {
  const target = readTarget(req, res)
  if (!target) return
  const body = parseRecall(req.body)
  if (!body.ok) {
    sendError(res, 422, body.error, fieldErrors(body.field, body.error))
    return
  }
  const checked = await checkRecall(target.userId, target.slug, body.value.round, body.value.answers, target.lang)
  if (checked.kind === 'ok') res.json(checked.result)
  else if (checked.kind === 'not-found') sendError(res, 404, NOT_FOUND)
  else if (checked.kind === 'not-due') sendError(res, 409, 'This check is not due')
  else sendError(res, 422, checked.message, fieldErrors('answers', checked.message))
})
