import { Router, type Request, type Response } from 'express'
import { getUser } from '../auth/sessionMiddleware.js'
import { getPublishedExperiment, listPublishedExperiments } from '../db/experiments.js'
import { getExperimentCover } from '../db/images.js'
import { parseExperimentFilters } from './experimentFilters.js'
import { LANG_ERROR, parseLang, SLUG } from './shared/params.js'
import { parsePagination } from './shared/pagination.js'
import { sendImage } from './shared/sendImage.js'

export const experimentsRouter = Router()

experimentsRouter.get('/', async (req: Request, res: Response) => {
  const pagination = parsePagination(req.query)
  if (!pagination.ok) {
    res.status(400).json({ error: pagination.error })
    return
  }
  const parsed = parseExperimentFilters(req.query)
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error })
    return
  }

  try {
    res.json(await listPublishedExperiments(parsed.filters, pagination.page, pagination.pageSize))
  } catch (err) {
    console.error('GET /api/experiments failed', err)
    res.status(500).json({ error: 'Could not load experiments' })
  }
})

experimentsRouter.get('/:slug', async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    res.status(400).json({ error: LANG_ERROR })
    return
  }
  const slug = String(req.params.slug)
  if (!SLUG.test(slug)) {
    res.status(404).json({ error: 'Experiment not found' })
    return
  }

  try {
    const experiment = await getPublishedExperiment(slug, lang, getUser(res)?.id ?? null)
    if (!experiment) {
      res.status(404).json({ error: 'Experiment not found' })
      return
    }
    res.json(experiment)
  } catch (err) {
    console.error(`GET /api/experiments/${slug} failed`, err)
    res.status(500).json({ error: 'Could not load the experiment' })
  }
})

experimentsRouter.get('/:slug/images/cover', async (req: Request, res: Response) => {
  const slug = String(req.params.slug)
  if (!SLUG.test(slug)) {
    res.status(404).json({ error: 'Image not found' })
    return
  }

  try {
    const image = await getExperimentCover(slug)
    if (!image) {
      res.status(404).json({ error: 'Image not found' })
      return
    }
    sendImage(req, res, image)
  } catch (err) {
    console.error(`GET /api/experiments/${slug}/images/cover failed`, err)
    res.status(500).json({ error: 'Could not load the image' })
  }
})
