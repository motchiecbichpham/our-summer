// The lab cotton swab: a thin stick with an oval cotton bud at each end, lying on the table.
// Same proportions as the bench swab in client/src/three/lab/items.ts (stick 150 long, bud radius 8 stretched 1.6, ~176 long).
// Toy-scale: the stick is 6 thick (bench: 5) so it still reads in the 6 views.
import { builder } from './kit/helpers.mjs'
const { parts, cyl } = builder()

const R = 3, Y = -8, STICK = 150, BUD_X = 76, A = 12, B = 8, N = 16
cyl('stick', 0, Y, 0, 2 * R, STICK, 'raised', 'x')
// Each bud is a short stack of discs along the stick whose radius follows an ellipse, so it reads as one smooth oval.
for (const [side, s] of [['l', -1], ['r', 1]]) {
  const sw = (2 * A) / N
  for (let i = 0; i < N; i++) {
    const xc = -A + sw * (i + 0.5)
    const r = B * Math.sqrt(1 - (xc / A) ** 2 * 0.97)
    cyl(`bud-${side}-${i}`, s * BUD_X + xc, Y, 0, 2 * r, sw + 0.4, 'sand', 'x', { line: false })
  }
}

export default { name: 'Cotton swab', parts, markers: [] }
