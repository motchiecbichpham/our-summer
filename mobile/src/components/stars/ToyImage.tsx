import { tokens } from '../../theme/tokens'
import { SvgImage } from '../ui'

/** A locked toy's silhouette colour. */
const LOCKED_TINT = tokens.color['line-strong']

type ToyImageProps = { url: string; size: number; locked?: boolean }

/**
 * A toy's front-right view, from the URL the API returns. A locked toy is the same image as a silhouette (a tint, as
 * the web's CSS filter). If the image fails, the frame stays empty (the web's ToyImage, achievements.md).
 */
export function ToyImage({ url, size, locked = false }: ToyImageProps) {
  return <SvgImage url={url} size={size} tintColor={locked ? LOCKED_TINT : undefined} />
}
