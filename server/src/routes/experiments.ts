import { Router, type Request, type Response } from 'express'
import { getUser } from '../auth/sessionMiddleware.js'
import { getPublishedExperiment, listPublishedExperiments } from '../db/experiments.js'
import { getExperimentCover, getMaterialImage } from '../db/images.js'
import { MATERIAL_VIEWS, type MaterialView } from '../types/experiment.js'
import { SLUG } from './caseStudies.js'
import { parseExperimentFilters } from './experimentFilters.js'
import { LANG_ERROR, parseLang } from './listFilters.js'
import { parsePagination } from './pagination.js'
import { sendImage } from './sendImage.js'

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

const isMaterialView = (value: string): value is MaterialView => (MATERIAL_VIEWS as readonly string[]).includes(value)

experimentsRouter.get('/:slug/materials/:material/images/:view', async (req: Request, res: Response) => {
  const slug = String(req.params.slug)
  const material = String(req.params.material)
  const view = String(req.params.view)
  if (!SLUG.test(slug) || !SLUG.test(material) || !isMaterialView(view)) {
    res.status(404).json({ error: 'Image not found' })
    return
  }

  try {
    const image = await getMaterialImage(slug, material, view)
    if (!image) {
      res.status(404).json({ error: 'Image not found' })
      return
    }
    sendImage(req, res, image)
  } catch (err) {
    console.error(`GET /api/experiments/${slug}/materials/${material}/images/${view} failed`, err)
    res.status(500).json({ error: 'Could not load the image' })
  }
})
