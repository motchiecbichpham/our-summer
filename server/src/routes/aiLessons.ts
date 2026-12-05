import { Router, type NextFunction, type Request, type Response } from 'express'
import { getUser, requireUser } from '../auth/sessionMiddleware.js'
import { checkAiRecall, getLesson, listLessons, saveAiPrediction } from '../db/aiLessons.js'
import { getRecapAudio, getRecapCaptions } from '../db/aiRecaps.js'
import { toVtt } from '../recap/vtt.js'
import { type PublicUser } from '../types/user.js'
import { parsePrediction, parseRecall } from './learningInput.js'
import { fieldErrors, sendError, UNSUPPORTED_MEDIA_TYPE } from './shared/errors.js'
import { LANG_ERROR, parseLang, SLUG } from './shared/params.js'
import { sendMedia } from './shared/sendMedia.js'

/** `/api/ai-lessons`: the AI Basics list and lesson pages (public), and the guess and recall (signed in). */
export const aiLessonsRouter = Router()

const NOT_FOUND = 'Lesson not found'

aiLessonsRouter.use((_req: Request, res: Response, next: NextFunction) => {
  // The status and the due recall belong to the student.
  res.set('Cache-Control', 'private, no-store')
  next()
})

function readLang(req: Request, res: Response) {
  const lang = parseLang(req.query.lang)
  if (lang === null) sendError(res, 400, LANG_ERROR)
  return lang
}

function readSlug(req: Request, res: Response): string | null {
  const slug = String(req.params.slug)
  if (SLUG.test(slug)) return slug
  sendError(res, 404, NOT_FOUND)
  return null
}

aiLessonsRouter.get('/', async (req: Request, res: Response) => {
  const lang = readLang(req, res)
  if (!lang) return
  res.json({ data: await listLessons(getUser(res)?.id ?? null, lang) })
})

aiLessonsRouter.get('/:slug', async (req: Request, res: Response) => {
  const lang = readLang(req, res)
  if (!lang) return
  const slug = readSlug(req, res)
  if (!slug) return
  const lesson = await getLesson(slug, getUser(res)?.id ?? null, lang)
  if (lesson) res.json(lesson)
  else sendError(res, 404, NOT_FOUND)
})

// --- Pin's recap media (public, docs/specs/ai-lesson-recap.md) ---

const NO_RECAP = 'No recap in this language'

/** The path's `:lang`: 400 when it isn't a content language (unlike `?lang=`, it has no default). */
function readPathLang(req: Request, res: Response) {
  const lang = parseLang(String(req.params.lang))
  if (lang === null) sendError(res, 400, LANG_ERROR)
  return lang
}

aiLessonsRouter.get('/:slug/recap/:lang/audio', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const lang = readPathLang(req, res)
  if (!lang) return
  const audio = await getRecapAudio(slug, lang)
  if (audio) sendMedia(req, res, audio)
  else sendError(res, 404, NO_RECAP)
})

aiLessonsRouter.get('/:slug/recap/:lang/captions', async (req: Request, res: Response) => {
  const slug = readSlug(req, res)
  if (!slug) return
  const lang = readPathLang(req, res)
  if (!lang) return
  const found = await getRecapCaptions(slug, lang)
  if (!found) {
    sendError(res, 404, NO_RECAP)
    return
  }
  const versioned = req.query.v === found.sha256.slice(0, 12)
  res.set({
    'Content-Type': 'text/vtt; charset=utf-8',
    'Cache-Control': versioned ? 'public, max-age=31536000, immutable' : 'public, no-cache',
    'X-Content-Type-Options': 'nosniff',
  })
  res.send(toVtt(found.captions))
})

// --- The learning loop (signed in, JSON) ---

const learningPost = [
  requireUser,
  (req: Request, res: Response, next: NextFunction) => {
    if (!req.is('application/json')) {
      sendError(res, 415, UNSUPPORTED_MEDIA_TYPE)
      return
    }
    next()
  },
]

const student = (res: Response) => (getUser(res) as PublicUser).id

aiLessonsRouter.post('/:slug/prediction', ...learningPost, async (req: Request, res: Response) => {
  const lang = readLang(req, res)
  if (!lang) return
  const slug = readSlug(req, res)
  if (!slug) return
  const body = parsePrediction(req.body)
  if (!body.ok) {
    sendError(res, 422, body.error, fieldErrors(body.field, body.error))
    return
  }
  const saved = await saveAiPrediction(student(res), slug, body.value.optionId, lang)
  if (saved.kind === 'ok') res.json(saved.result)
  else if (saved.kind === 'not-found') sendError(res, 404, NOT_FOUND)
  else sendError(res, 422, saved.message, fieldErrors('optionId', saved.message))
})

aiLessonsRouter.post('/:slug/recall', ...learningPost, async (req: Request, res: Response) => {
  const lang = readLang(req, res)
  if (!lang) return
  const slug = readSlug(req, res)
  if (!slug) return
  const body = parseRecall(req.body)
  if (!body.ok) {
    sendError(res, 422, body.error, fieldErrors(body.field, body.error))
    return
  }
  const checked = await checkAiRecall(student(res), slug, body.value.round, body.value.answers, lang)
  if (checked.kind === 'ok') res.json(checked.result)
  else if (checked.kind === 'not-found') sendError(res, 404, NOT_FOUND)
  else if (checked.kind === 'not-due') sendError(res, 409, 'This check is not due')
  else sendError(res, 422, checked.message, fieldErrors('answers', checked.message))
})
