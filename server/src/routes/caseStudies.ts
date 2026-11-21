import { Router, type Request, type Response } from 'express'
import { listPublishedCaseStudies } from '../db/caseStudies.js'
import { parsePagination } from './pagination.js'

export const caseStudiesRouter = Router()

caseStudiesRouter.get('/', async (req: Request, res: Response) => {
  const parsed = parsePagination(req.query)
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error })
    return
  }

  try {
    res.json(await listPublishedCaseStudies(parsed.page, parsed.pageSize))
  } catch (err) {
    console.error('GET /api/case-studies failed', err)
    res.status(500).json({ error: 'Could not load case studies' })
  }
})
