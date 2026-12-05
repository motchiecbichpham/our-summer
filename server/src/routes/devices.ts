import { Router, type Request, type Response } from 'express'
import { listDevicesInPublishedCases } from '../db/devices.js'
import { LANG_ERROR, parseLang } from './shared/params.js'
import { sendError } from './shared/errors.js'

export const devicesRouter = Router()

devicesRouter.get('/', async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang)
  if (lang === null) {
    sendError(res, 400, LANG_ERROR)
    return
  }

  try {
    res.json({ items: await listDevicesInPublishedCases(lang) })
  } catch (err) {
    console.error('GET /api/devices failed', err)
    sendError(res, 500, 'Could not load devices')
  }
})
