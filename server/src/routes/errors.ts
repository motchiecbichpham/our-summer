import { type NextFunction, type Request, type Response } from 'express'

/** Unknown `/api/*` paths get JSON, not Express's HTML page. */
export function apiNotFound(_req: Request, res: Response): void {
  res.status(404).json({ error: 'Not found' })
}

/**
 * The last middleware: any error a handler throws or rejects with (Express 5 forwards rejected promises) ends here
 * and gets a JSON body. Handlers keep their own try/catch only when they answer differently (a fallback, a
 * specific message the client shows).
 */
export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction): void {
  if (typeof err === 'object' && err !== null && (err as { type?: unknown }).type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON' })
    return
  }
  if (typeof err === 'object' && err !== null && (err as { type?: unknown }).type === 'entity.too.large') {
    res.status(413).json({ error: 'Request body is too large' })
    return
  }
  console.error(`${req.method} ${req.originalUrl} failed`, err)
  if (res.headersSent) {
    next(err)
    return
  }
  res.status(500).json({ error: 'Something went wrong' })
}
