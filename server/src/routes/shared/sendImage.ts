import { type Request, type Response } from 'express'
import { type StoredImage } from '../../db/images.js'

/** `private`: for an image only its signed-in viewer may see (an admin's draft cover), which no shared cache keeps. */
export function sendImage(req: Request, res: Response, image: StoredImage, options: { private?: boolean } = {}) {
  const versioned = req.query.v === image.sha256.slice(0, 12)
  const scope = options.private ? 'private' : 'public'
  res.set({
    'Content-Type': image.contentType,
    ETag: `"${image.sha256}"`,
    'Cache-Control': versioned ? `${scope}, max-age=31536000, immutable` : `${scope}, no-cache`,
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
  })
  if (req.fresh) {
    res.status(304).end()
    return
  }
  res.send(image.data)
}
