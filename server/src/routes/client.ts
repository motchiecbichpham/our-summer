import path from 'node:path'
import express, { type NextFunction, type Request, type Response } from 'express'

/**
 * Serves the built Vite client from `dir`, so the app and the API share one origin. Any page request outside
 * `/api` gets `index.html` (the client router takes over); asset misses fall through to a plain 404.
 */
export function serveClient(dir: string): express.Router {
  const router = express.Router()
  router.use(express.static(dir, { index: false }))
  router.get(/^\/(?!api(?:\/|$)).*/, (req: Request, res: Response, next: NextFunction) => {
    if (!req.accepts('html')) {
      next()
      return
    }
    res.sendFile(path.join(dir, 'index.html'))
  })
  return router
}
