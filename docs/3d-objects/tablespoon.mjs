// The lab measure: a flat-handled tablespoon with an oval, hollow bowl, lying on the table.
// Same proportions and colour as the bench spoon in client/src/three/lab/items.ts (handle 150 x 16, bowl 65 x 52, ~210 long).
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, label } = builder()

const BX = 52, A = 32.5, B = 26, N = 21, RIM = -15
const sw = (2 * A) / N
// Handle: a flat tail on the table, then a neck that climbs to the bowl.
const tail = box('tail', -81, -2.5, 0, 72, 5, 16, 'line-strong')
rect(tail, 'top', 8, 7, 56, 2, 'ink-2', 1, false)
label(tail, 'top', 8, 3, 56, 10, '1 TBSP', 7, 'raised')
label(tail, 'bottom', 8, 3, 56, 10, '15 ML', 7, 'raised')
cyl('tail-end', -117, -2.5, 0, 16, 5, 'line-strong')
cyl('hang-hole', -117, -5.2, 0, 5, 0.8, 'ink-2', 'y', { line: false })
const neck = box('neck', -10, -6.5, 0, 72, 5, 16, 'line-strong', { rotate: [0, 0, 6.5] })
rect(neck, 'top', 4, 7, 60, 2, 'ink-2', 1, false)
rect(neck, 'bottom', 4, 7, 60, 2, 'ink-2', 1, false)
// Bowl: slices along the spoon. Floor curves up at both ends; side walls leave a hollow in the middle.
for (let i = 0; i < N; i++) {
  const xc = -A + sw * (i + 0.5)
  const w = B * Math.sqrt(1 - (xc / A) ** 2)
  const x = BX + xc
  const floorY = -1.5 - 5 * (xc / A) ** 2
  box(`floor-${i}`, x, floorY, 0, sw + 0.4, 3, 2 * w, 'muted', { line: false })
  const top = floorY - 1.5
  const h = top - RIM
  const wall = (id, z, d, wd) => box(id, x, (top + RIM) / 2, z, sw + 0.4, h, wd, 'line-strong', { line: false })
  if (i === 0 || i === N - 1) wall(`end-${i}`, 0, 0, 2 * w)
  else for (const s of [-1, 1]) { const d = Math.min(4, w); wall(`wall-${i}-${s}`, s * (w - d / 2), d, d) }
}
// Rim ring and underside rib so the bowl reads from every side.
box('rib-under', BX + 6, -0.8, 0, 40, 1.6, 3, 'ink-2', { line: false })
box('rim-top-a', BX, RIM - 0.4, B - 2, 44, 0.8, 1.2, 'ink-2', { line: false })
box('rim-top-b', BX, RIM - 0.4, -B + 2, 44, 0.8, 1.2, 'ink-2', { line: false })

export default {
  name: 'Tablespoon',
  parts,
  markers: [
    { name: 'OPENING', at: [BX, -7, 0], dir: '-y' },
    { name: 'POUR', at: [BX + A, RIM + 4, 0], dir: '+x' },
  ],
}
