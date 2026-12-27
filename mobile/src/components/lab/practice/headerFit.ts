// What the lab's header has room for (docs/specs/mobile-lab-landscape.md, 4 "Header"): the buttons never shrink, so on
// a narrow screen the estimated time goes first, then the progress bar.
const ESTIMATE_FROM = 700
const BAR_FROM = 520
/** The header's texts stop growing here with the system text size, so its buttons stay on screen. */
export const HEADER_MAX_FONT_SCALE = 1.3

export function headerFit(width: number, fontScale: number): { estimate: boolean; bar: boolean } {
  const room = width / Math.min(Math.max(fontScale, 1), HEADER_MAX_FONT_SCALE)
  return { estimate: room >= ESTIMATE_FROM, bar: room >= BAR_FROM }
}
