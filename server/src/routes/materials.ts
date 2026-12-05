import { Router, type Request, type Response } from 'express'
import { listMaterialsInPublishedExperiments } from '../db/materials.js'
import { LANG_ERROR, parseLang } from './shared/params.js'
import { sendError } from './shared/errors.js'

export const materialsRouter = Router()

materialsRouter.get('/', async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    sendError(res, 400, LANG_ERROR)
    return
  }

  try {
    res.json({ items: await listMaterialsInPublishedExperiments(lang) })
  } catch (err) {
    console.error('GET /api/materials failed', err)
    sendError(res, 500, 'Could not load materials')
  }
})
