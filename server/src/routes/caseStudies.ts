import { Router, type Request, type Response } from 'express'
import { getUser } from '../auth/sessionMiddleware.js'
import { getPublishedCaseStudy, listPublishedCaseStudies } from '../db/caseStudies.js'
import { getCaseStudyCover } from '../db/images.js'
import { parseCaseStudyFilters } from './caseStudyFilters.js'
import { LANG_ERROR, parseLang, SLUG } from './shared/params.js'
import { parsePagination } from './shared/pagination.js'
import { sendImage } from './shared/sendImage.js'

export const caseStudiesRouter = Router()

caseStudiesRouter.get('/', async (req: Request, res: Response) => {
  const pagination = parsePagination(req.query)
  if (!pagination.ok) {
    res.status(400).json({ error: pagination.error })
    return
  }
  const parsed = parseCaseStudyFilters(req.query)
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error })
    return
  }

  try {
    res.json(await listPublishedCaseStudies(parsed.filters, pagination.page, pagination.pageSize))
  } catch (err) {
    console.error('GET /api/case-studies failed', err)
    res.status(500).json({ error: 'Could not load case studies' })
  }
})

caseStudiesRouter.get('/:slug', async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    res.status(400).json({ error: LANG_ERROR })
    return
  }
  const slug = String(req.params.slug)
  if (!SLUG.test(slug)) {
    res.status(404).json({ error: 'Case study not found' })
    return
  }

  try {
    const caseStudy = await getPublishedCaseStudy(slug, lang, getUser(res)?.id ?? null)
    if (!caseStudy) {
      res.status(404).json({ error: 'Case study not found' })
      return
    }
    res.json(caseStudy)
  } catch (err) {
    console.error(`GET /api/case-studies/${slug} failed`, err)
    res.status(500).json({ error: 'Could not load the case study' })
  }
})

caseStudiesRouter.get('/:slug/images/cover', async (req: Request, res: Response) => {
  const slug = String(req.params.slug)
  if (!SLUG.test(slug)) {
    res.status(404).json({ error: 'Image not found' })
    return
  }

  try {
    const image = await getCaseStudyCover(slug)
    if (!image) {
      res.status(404).json({ error: 'Image not found' })
      return
    }
    sendImage(req, res, image)
  } catch (err) {
    console.error(`GET /api/case-studies/${slug}/images/cover failed`, err)
    res.status(500).json({ error: 'Could not load the image' })
  }
})
