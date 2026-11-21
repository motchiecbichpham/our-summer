import { Router, type Request, type Response } from 'express'
import { listDevicesInPublishedCases } from '../db/devices.js'
import { LANG_ERROR, parseLang } from './caseStudyFilters.js'

export const devicesRouter = Router()

devicesRouter.get('/', async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    res.status(400).json({ error: LANG_ERROR })
    return
  }

  try {
    res.json({ items: await listDevicesInPublishedCases(lang) })
  } catch (err) {
    console.error('GET /api/devices failed', err)
    res.status(500).json({ error: 'Could not load devices' })
  }
})
