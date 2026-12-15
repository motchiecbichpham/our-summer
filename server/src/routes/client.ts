import { existsSync } from 'node:fs'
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

/** The 3D lab bench the mobile app shows in a WebView, one of the built client's pages. */
const EMBED_PAGE = 'embed.html'

/** What to log at startup when the mobile app's 3D bench can't be served (the app then shows its 2D list), else null. */
export function missingSceneNotice(clientDist: string | undefined): string | null {
  if (!clientDist) return 'Mobile 3D lab bench not served (CLIENT_DIST is empty). For the mobile app, run `npm run dev:server:mobile`.'
  if (existsSync(path.join(clientDist, EMBED_PAGE))) return null
  return `Mobile 3D lab bench not served: no ${EMBED_PAGE} in ${path.resolve(clientDist)}. Run \`npm run build --prefix client\`.`
}
