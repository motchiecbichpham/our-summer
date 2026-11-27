// Where the tour bubble goes next to its target (docs/specs/product-tour.md, "What it looks like"). Pure, so it's
// unit tested: the bubble never covers the target; below if it fits, else above, else bottom-centred.

export type Box = { top: number; left: number; width: number; height: number }
export type Size = { width: number; height: number }
export type Side = 'below' | 'above' | 'bottom'
export type Placement = { top: number; left: number; side: Side; /** The arrow's x inside the bubble. */ arrowLeft: number }

/** Space between the spotlight's edge and the target. */
export const SPOT_PADDING = 8
const GAP = 12
const MARGIN = 12
const ARROW_INSET = 20

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max))

export function placeBubble(target: Box, bubble: Size, viewport: Size): Placement {
  const spotTop = target.top - SPOT_PADDING
  const spotBottom = target.top + target.height + SPOT_PADDING
  const centre = target.left + target.width / 2
  const left = clamp(centre - bubble.width / 2, MARGIN, viewport.width - MARGIN - bubble.width)
  const arrowLeft = clamp(centre - left, ARROW_INSET, bubble.width - ARROW_INSET)

  if (spotBottom + GAP + bubble.height <= viewport.height - MARGIN) {
    return { top: spotBottom + GAP, left, side: 'below', arrowLeft }
  }
  if (spotTop - GAP - bubble.height >= MARGIN) {
    return { top: spotTop - GAP - bubble.height, left, side: 'above', arrowLeft }
  }
  return {
    top: viewport.height - MARGIN - bubble.height,
    left: clamp((viewport.width - bubble.width) / 2, MARGIN, viewport.width - MARGIN - bubble.width),
    side: 'bottom',
    arrowLeft: bubble.width / 2,
  }
}
