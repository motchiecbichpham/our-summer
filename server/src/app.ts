import express, { type Request, type Response } from 'express'
import { pool } from './db.js'
import { caseStudiesRouter } from './routes/caseStudies.js'
import { devicesRouter } from './routes/devices.js'

/** Builds the Express app without starting it, so tests can run it on a random port. */
export function createApp() {
  const app = express()
  app.use(express.json())

  app.get('/api/health', async (_req: Request, res: Response) => {
    try {
      await pool.query('SELECT 1')
      res.json({ status: 'ok' })
    } catch (err) {
      console.error(err)
      res.status(503).json({ status: 'database unavailable' })
    }
  })

  app.use('/api/case-studies', caseStudiesRouter)
  app.use('/api/devices', devicesRouter)

  return app
}
