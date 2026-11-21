import { Router, type Request, type Response } from 'express'
import { listPublishedCaseStudies } from '../db/caseStudies.js'
import { parseCaseStudyFilters } from './caseStudyFilters.js'
import { parsePagination } from './pagination.js'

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
