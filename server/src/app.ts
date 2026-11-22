import cookieParser from 'cookie-parser'
import express, { type NextFunction, type Request, type Response } from 'express'
import { loadUser } from './auth/sessionMiddleware.js'
import { pool } from './db.js'
import { authRouter } from './routes/auth.js'
import { caseStudiesRouter } from './routes/caseStudies.js'
import { deviceHubRouter } from './routes/deviceHub.js'
import { devicesRouter } from './routes/devices.js'
import { experimentsRouter } from './routes/experiments.js'
import { materialsRouter } from './routes/materials.js'
import { practiceRouter } from './routes/practice.js'
import { profileRouter } from './routes/profile.js'

export function createApp() {
  const app = express()
  if (process.env.TRUST_PROXY) {
    const hops = Number(process.env.TRUST_PROXY)
    app.set('trust proxy', Number.isInteger(hops) ? hops : process.env.TRUST_PROXY)
  }
  app.use(express.json())
  app.use(cookieParser())
  app.use('/api', loadUser)

  app.get('/api/health', async (_req: Request, res: Response) => {
    try {
      await pool.query('SELECT 1')
      res.json({ status: 'ok' })
    } catch (err) {
      console.error(err)
      res.status(503).json({ status: 'database unavailable' })
    }
  })

  app.use('/api/auth', authRouter)
  app.use('/api/case-studies', caseStudiesRouter)
  app.use('/api/device-hub', deviceHubRouter)
  app.use('/api/devices', devicesRouter)
  app.use('/api/experiments', experimentsRouter)
  app.use('/api/materials', materialsRouter)
  app.use('/api/practice', practiceRouter)
  app.use('/api/profile', profileRouter)

  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (typeof err === 'object' && err !== null && (err as { type?: unknown }).type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON' })
      return
    }
    next(err)
  })

  return app
}
