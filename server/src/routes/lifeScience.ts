import { Router, type Request, type Response } from 'express'
import { getLifeScienceCover } from '../db/images.js'
import { listPublishedCourses } from '../db/lifeScience.js'
import { LANG_ERROR, parseLang, SLUG } from './params.js'
import { parsePagination } from './pagination.js'
import { sendImage } from './sendImage.js'
import { sendError } from './errors.js'

export const lifeScienceRouter = Router()

lifeScienceRouter.get('/', async (req: Request, res: Response) => {
  const pagination = parsePagination(req.query)
  if (!pagination.ok) {
    sendError(res, 400, pagination.error)
    return
  }
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    sendError(res, 400, LANG_ERROR)
    return
  }

  try {
    res.json(await listPublishedCourses(lang, pagination.page, pagination.pageSize))
  } catch (err) {
    console.error('GET /api/life-science-courses failed', err)
    sendError(res, 500, 'Could not load courses')
  }
})

lifeScienceRouter.get('/:slug/images/cover', async (req: Request, res: Response) => {
  const slug = String(req.params.slug)
  if (!SLUG.test(slug)) {
    sendError(res, 404, 'Image not found')
    return
  }

  try {
    const image = await getLifeScienceCover(slug)
    if (!image) {
      sendError(res, 404, 'Image not found')
      return
    }
    sendImage(req, res, image)
  } catch (err) {
    console.error(`GET /api/life-science-courses/${slug}/images/cover failed`, err)
    sendError(res, 500, 'Could not load the image')
  }
})
