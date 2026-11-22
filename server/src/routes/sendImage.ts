import { type Request, type Response } from 'express'
import { type StoredImage } from '../db/images.js'

export function sendImage(req: Request, res: Response, image: StoredImage) {
  const versioned = req.query.v === image.sha256.slice(0, 12)
  res.set({
    'Content-Type': image.contentType,
    ETag: `"${image.sha256}"`,
    'Cache-Control': versioned ? 'public, max-age=31536000, immutable' : 'public, no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
  })
  if (req.fresh) {
    res.status(304).end()
    return
  }
  res.send(image.data)
}
