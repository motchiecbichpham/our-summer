import { Router, type Request, type Response } from 'express'
import { getUser } from '../auth/sessionMiddleware.js'
import { getPublishedCaseStudy, listPublishedCaseStudies } from '../db/caseStudies.js'
import { getCaseStudyCover } from '../db/images.js'
import { parseCaseStudyFilters } from './caseStudyFilters.js'
import { LANG_ERROR, parseLang, SLUG } from './shared/params.js'
import { parsePagination } from './shared/pagination.js'
import { sendImage } from './shared/sendImage.js'
import { sendError } from './shared/errors.js'

export const caseStudiesRouter = Router()

caseStudiesRouter.get('/', async (req: Request, res: Response) => {
  const pagination = parsePagination(req.query)
  if (!pagination.ok) {
    sendError(res, 400, pagination.error)
    return
  }
  const parsed = parseCaseStudyFilters(req.query)
  if (!parsed.ok) {
    sendError(res, 400, parsed.error)
    return
  }

  try {
    res.json(await listPublishedCaseStudies(parsed.filters, pagination.page, pagination.pageSize))
  } catch (err) {
    console.error('GET /api/case-studies failed', err)
    sendError(res, 500, 'Could not load case studies')
  }
})

caseStudiesRouter.get('/:slug', async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    sendError(res, 400, LANG_ERROR)
    return
  }
  const slug = String(req.params.slug)
  if (!SLUG.test(slug)) {
    sendError(res, 404, 'Case study not found')
    return
  }

  try {
    const caseStudy = await getPublishedCaseStudy(slug, lang, getUser(res)?.id ?? null)
    if (!caseStudy) {
      sendError(res, 404, 'Case study not found')
      return
    }
    res.json(caseStudy)
  } catch (err) {
    console.error(`GET /api/case-studies/${slug} failed`, err)
    sendError(res, 500, 'Could not load the case study')
  }
})

caseStudiesRouter.get('/:slug/images/cover', async (req: Request, res: Response) => {
  const slug = String(req.params.slug)
  if (!SLUG.test(slug)) {
    sendError(res, 404, 'Image not found')
    return
  }

  try {
    const image = await getCaseStudyCover(slug)
    if (!image) {
      sendError(res, 404, 'Image not found')
      return
    }
    sendImage(req, res, image)
  } catch (err) {
    console.error(`GET /api/case-studies/${slug}/images/cover failed`, err)
    sendError(res, 500, 'Could not load the image')
  }
})
