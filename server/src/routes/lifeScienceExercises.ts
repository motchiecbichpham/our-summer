import { Router, type Request, type Response } from 'express'
import { getLifeScienceExerciseCover } from '../db/images.js'
import { getPublishedExercise, listPublishedExercises } from '../db/lifeScienceExercises.js'
import { EXERCISE_AGE_RANGES, type ExerciseAgeRange } from '../types/lifeScience.js'
import { sendError } from './shared/errors.js'
import { parsePagination } from './shared/pagination.js'
import { LANG_ERROR, parseLang, SLUG } from './shared/params.js'
import { sendImage } from './shared/sendImage.js'

export const lifeScienceExercisesRouter = Router()

const AGE_ERROR = `age must be a comma-separated list of ${EXERCISE_AGE_RANGES.join(', ')}`

const isAgeRange = (value: string): value is ExerciseAgeRange => (EXERCISE_AGE_RANGES as readonly string[]).includes(value)

/** The `age` query param as age ranges; empty when there is none, null when it is invalid. */
function parseAges(value: unknown): ExerciseAgeRange[] | null {
  if (value === undefined) return []
  if (typeof value !== 'string') return null
  const ages = [...new Set(value.split(',').map((age) => age.trim()).filter(Boolean))]
  return ages.every(isAgeRange) ? ages : null
}

lifeScienceExercisesRouter.get('/', async (req: Request, res: Response) => {
  const pagination = parsePagination(req.query)
  if (!pagination.ok) return sendError(res, 400, pagination.error)
  const lang = parseLang(req.query.lang)
  if (lang === null) return sendError(res, 400, LANG_ERROR)
  const ages = parseAges(req.query.age)
  if (ages === null) return sendError(res, 400, AGE_ERROR)

  res.json(await listPublishedExercises({ lang, ages, page: pagination.page, pageSize: pagination.pageSize }))
})

lifeScienceExercisesRouter.get('/:slug/images/cover', async (req: Request, res: Response) => {
  const slug = String(req.params.slug)
  const image = SLUG.test(slug) ? await getLifeScienceExerciseCover(slug) : null
  if (!image) return sendError(res, 404, 'Image not found')
  sendImage(req, res, image)
})

lifeScienceExercisesRouter.get('/:slug', async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang)
  if (lang === null) return sendError(res, 400, LANG_ERROR)
  const slug = String(req.params.slug)
  const exercise = SLUG.test(slug) ? await getPublishedExercise(slug, lang) : null
  if (!exercise) return sendError(res, 404, 'Exercise not found')
  res.json(exercise)
})
