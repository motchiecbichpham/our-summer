import { Router, type Request, type Response } from 'express'
import { getLifeScienceCover } from '../db/images.js'
import { getPublishedCourse, listPublishedCourses } from '../db/lifeScience.js'
import { LANG_ERROR, parseLang, SLUG } from './shared/params.js'
import { parsePagination } from './shared/pagination.js'
import { sendImage } from './shared/sendImage.js'

export const lifeScienceRouter = Router()

lifeScienceRouter.get('/', async (req: Request, res: Response) => {
  const pagination = parsePagination(req.query)
  if (!pagination.ok) {
    res.status(400).json({ error: pagination.error })
    return
  }
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    res.status(400).json({ error: LANG_ERROR })
    return
  }

  try {
    res.json(await listPublishedCourses(lang, pagination.page, pagination.pageSize))
  } catch (err) {
    console.error('GET /api/life-science-courses failed', err)
    res.status(500).json({ error: 'Could not load courses' })
  }
})

lifeScienceRouter.get('/:slug/images/cover', async (req: Request, res: Response) => {
  const slug = String(req.params.slug)
  if (!SLUG.test(slug)) {
    res.status(404).json({ error: 'Image not found' })
    return
  }

  try {
    const image = await getLifeScienceCover(slug)
    if (!image) {
      res.status(404).json({ error: 'Image not found' })
      return
    }
    sendImage(req, res, image)
  } catch (err) {
    console.error(`GET /api/life-science-courses/${slug}/images/cover failed`, err)
    res.status(500).json({ error: 'Could not load the image' })
  }
})

lifeScienceRouter.get('/:slug', async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    res.status(400).json({ error: LANG_ERROR })
    return
  }
  const slug = String(req.params.slug)
  if (!SLUG.test(slug)) {
    res.status(404).json({ error: 'Course not found' })
    return
  }

  try {
    const course = await getPublishedCourse(slug, lang)
    if (!course) {
      res.status(404).json({ error: 'Course not found' })
      return
    }
    res.json(course)
  } catch (err) {
    console.error(`GET /api/life-science-courses/${slug} failed`, err)
    res.status(500).json({ error: 'Could not load the course' })
  }
})
