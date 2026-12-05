import { type Request, type Response } from 'express'

export type StoredMedia = { contentType: string; data: Buffer; sha256: string }

/**
 * Public media (a recap's audio), cached for a year when the URL carries its version. Answers a single byte range,
 * so an `<audio>` element can seek.
 */
export function sendMedia(req: Request, res: Response, media: StoredMedia) {
  const versioned = req.query.v === media.sha256.slice(0, 12)
  res.set({
    'Content-Type': media.contentType,
    ETag: `"${media.sha256}"`,
    'Accept-Ranges': 'bytes',
    'Cache-Control': versioned ? 'public, max-age=31536000, immutable' : 'public, no-cache',
    'X-Content-Type-Options': 'nosniff',
  })
  if (req.fresh) {
    res.status(304).end()
    return
  }
  const size = media.data.length
  const ranges = req.headers.range ? req.range(size) : undefined
  if (ranges === -1) {
    res.set('Content-Range', `bytes */${size}`).status(416).end()
    return
  }
  const first = Array.isArray(ranges) && ranges.type === 'bytes' && ranges.length === 1 ? ranges[0] : undefined
  if (!first) {
    res.send(media.data)
    return
  }
  res.status(206).set('Content-Range', `bytes ${first.start}-${first.end}/${size}`)
  res.send(media.data.subarray(first.start, first.end + 1))
}
