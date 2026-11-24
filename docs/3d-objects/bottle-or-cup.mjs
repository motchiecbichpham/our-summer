// The lab vessel: a clear tapered cup with a foot ring, a rolled rim, a pouring lip and ink measuring marks.
// Same proportions as the bench cup in client/src/three/lab/items.ts (radius 48 to 54, height 190).
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, label } = builder()

const H = 190, FOOT = 8, STEPS = 16
const wall = (H - FOOT) / STEPS
const diaAt = (i) => 88 + (i * 20) / (STEPS - 1)
const radiusAt = (y) => diaAt(Math.min(STEPS - 1, Math.max(0, Math.floor((-y - FOOT) / wall)))) / 2

cyl('foot', 0, -4, 0, 82, FOOT, 'liquid')
cyl('foot-ring', 0, -9, 0, 90, 2, 'line-strong')
for (let i = 0; i < STEPS; i++) cyl(`wall-${i}`, 0, -FOOT - wall / 2 - i * wall, 0, diaAt(i), wall + 0.4, 'liquid', 'y', { line: false })
// Rolled rim, inside shadow and pouring lip.
cyl('rim', 0, -H, 0, 116, 7, 'raised')
cyl('rim-lip', 0, -H - 3.6, 0, 104, 1.6, 'line-strong')
cyl('floor', 0, -H - 4.2, 0, 94, 1.6, 'raised')
cyl('floor-ring', 0, -H - 5.2, 0, 70, 0.8, 'liquid')
const lip = box('lip', 57, -H, 0, 14, 7, 22, 'raised')
rect(lip, 'top', 3, 4, 8, 14, 'ink-2', 1, false)
// Measuring marks on the front, long and short alternating.
for (let i = 0; i < 4; i++) {
  const y = -(40 + i * 36)
  box(`mark-${i}`, 0, y, radiusAt(y) + 1, i % 2 ? 14 : 24, 2.5, 3, 'ink-2', { line: false })
}
// Back: volume plate with a mark scale.
const plate = box('plate', 0, -112, -radiusAt(-112) - 1, 44, 24, 3, 'raised')
label(plate, 'back', 0, 2, 44, 10, '250 ML', 7, 'ink-2')
for (let i = 0; i < 5; i++) rect(plate, 'back', 6 + i * 8, 15, 2, i % 2 ? 4 : 7, 'ink-2', 1, false)
// Sides: ribs, clear panels and a tag.
for (const s of [-1, 1]) {
  const y = -100
  const r = radiusAt(y)
  for (let i = 0; i < 3; i++) box(`rib-${s}-${i}`, s * (r + 0.5), y - 25 + i * 25, 0, 3, 5, 26, 'line-strong', { line: false })
}
const tag = box('tag', 0, -150, radiusAt(-150) + 1, 30, 12, 3, 'amber')
label(tag, 'front', 0, 1, 30, 10, 'CUP', 6, 'ink')
// Bottom: moulded code plate under the foot.
const code = box('code', 0, -0.8, 0, 46, 1.6, 30, 'line-strong', { line: false })
label(code, 'bottom', 0, 4, 46, 10, 'PET 1', 7, 'ink')
label(code, 'bottom', 0, 16, 46, 10, '250 ML', 6, 'ink')

export default {
  name: 'Bottle or cup',
  parts,
  markers: [
    { name: 'OPENING', at: [0, -H - 6, 0], dir: '-y' },
    { name: 'POUR', at: [66, -H, 0], dir: '+x' },
  ],
}
