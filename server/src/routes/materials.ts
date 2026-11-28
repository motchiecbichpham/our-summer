import { Router, type Request, type Response } from 'express'
import { listMaterialsInPublishedExperiments } from '../db/materials.js'
import { LANG_ERROR, parseLang } from './shared/params.js'

export const materialsRouter = Router()

materialsRouter.get('/', async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    res.status(400).json({ error: LANG_ERROR })
    return
  }

  try {
    res.json({ items: await listMaterialsInPublishedExperiments(lang) })
  } catch (err) {
    console.error('GET /api/materials failed', err)
    res.status(500).json({ error: 'Could not load materials' })
  }
})
