import { useState } from 'react'

/** A toy's front-right view. A locked toy is the same image as a silhouette (CSS filter, tokens). If the image
 *  fails, the frame stays empty: no made-up placeholder art. */
export function ToyImage({ src, locked = false, className = '' }: { src: string; locked?: boolean; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null)
  return (
    <span className={`toy-image${locked ? ' is-locked' : ''} ${className}`.trim()}>
      {failed !== src && <img src={src} alt="" loading="lazy" onError={() => setFailed(src)} />}
    </span>
  )
}
