import cookieParser from 'cookie-parser'
import path from 'node:path'
import express, { type Express, type Request, type Response } from 'express'
import { loadUser, requireAdmin } from './auth/sessionMiddleware.js'
import { pool } from './db/pool.js'
import { ADMIN_BODY_LIMIT, adminRouter } from './routes/admin.js'
import { aiLessonsRouter } from './routes/aiLessons.js'
import { aiPracticeRouter } from './routes/aiPractice.js'
import { authRouter } from './routes/auth.js'
import { caseStudiesRouter } from './routes/caseStudies.js'
import { serveClient } from './routes/client.js'
import { deviceHubRouter } from './routes/deviceHub.js'
import { apiNotFound, errorHandler, sendError } from './routes/shared/errors.js'
import { devicesRouter } from './routes/devices.js'
import { experimentsRouter } from './routes/experiments.js'
import { homeRouter } from './routes/home.js'
import { labPracticeRouter } from './routes/labPractice.js'
import { lifeScienceRouter } from './routes/lifeScience.js'
import { lifeScienceExercisesRouter } from './routes/lifeScienceExercises.js'
import { materialsRouter } from './routes/materials.js'
import { practiceRouter } from './routes/practice.js'
import { profileRouter } from './routes/profile.js'
import { starsRouter } from './routes/stars.js'

/** How long a health check that found the database down asks the caller to wait. */
const HEALTH_RETRY_SECONDS = 30

/** `extraRoutes` lets tests mount routes before the final 404 and error handlers. */
export function createApp(extraRoutes?: (app: Express) => void) {
  const app = express()
  if (process.env.TRUST_PROXY) {
    const hops = Number(process.env.TRUST_PROXY)
    app.set('trust proxy', Number.isInteger(hops) ? hops : process.env.TRUST_PROXY)
  }
  app.use(cookieParser())
  app.use('/api', loadUser)
  // Admin saves carry a cover image, so they get a larger body, read only once the admin is known.
  app.use('/api/admin', requireAdmin, express.json({ limit: ADMIN_BODY_LIMIT }))
  app.use(express.json())

  app.get('/api/health', async (_req: Request, res: Response) => {
    try {
      await pool.query('SELECT 1')
      res.json({ status: 'ok' })
    } catch (err) {
      console.error(err)
      res.set('Retry-After', String(HEALTH_RETRY_SECONDS))
      sendError(res, 503, 'Database unavailable')
    }
  })

  app.use('/api/admin', adminRouter)
  app.use('/api/ai-lessons', aiLessonsRouter)
  app.use('/api/ai-practice', aiPracticeRouter)
  app.use('/api/auth', authRouter)
  app.use('/api/case-studies', caseStudiesRouter)
  app.use('/api/device-hub', deviceHubRouter)
  app.use('/api/devices', devicesRouter)
  app.use('/api/experiments', experimentsRouter)
  app.use('/api/home', homeRouter)
  app.use('/api/lab-practice', labPracticeRouter)
  app.use('/api/life-science-courses', lifeScienceRouter)
  app.use('/api/life-science-exercises', lifeScienceExercisesRouter)
  app.use('/api/materials', materialsRouter)
  app.use('/api/practice', practiceRouter)
  app.use('/api/stars', starsRouter)
  app.use('/api/profile', profileRouter)

  extraRoutes?.(app)

  app.use('/api', apiNotFound)
  // In production the server also serves the built client (one origin); in dev the Vite proxy does.
  if (process.env.CLIENT_DIST) app.use(serveClient(path.resolve(process.env.CLIENT_DIST)))
  app.use(errorHandler)

  return app
}
