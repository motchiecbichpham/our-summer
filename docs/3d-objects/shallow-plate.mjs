// The lab shallow plate: a wide, low dish with a flared bowl, a foot ring and a rolled rim.
// Same proportions as the bench plate in client/src/three/lab/items.ts (rim radius 120, floor radius 90, height 22, foot 6).
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, label } = builder()

const FOOT = 6, H = 22, STEPS = 14
const wall = (H - FOOT) / STEPS
const diaAt = (i) => 180 + (i * 60) / (STEPS - 1) // 180 at the floor, 240 at the rim

// Foot ring with a recessed bottom and a stamped mark.
cyl('foot', 0, -FOOT / 2, 0, 176, FOOT, 'raised')
cyl('foot-recess', 0, -0.5, 0, 140, 1, 'sand', 'y', { line: false })
const stamp = box('stamp', 0, -0.2, 0, 70, 1.4, 36, 'line-strong', { line: false })
label(stamp, 'bottom', 0, 6, 70, 12, 'PLATE', 9, 'ink')
label(stamp, 'bottom', 0, 20, 70, 10, 'CERAMIC', 6, 'ink')
// Flared bowl built from fine steps: only the outer seams get no outline.
for (let i = 0; i < STEPS; i++) cyl(`wall-${i}`, 0, -FOOT - wall / 2 - i * wall, 0, diaAt(i), wall + 0.4, 'raised', 'y', { line: false })
// Rolled rim, then the open dish inside: edge shadow, sloped wall, floor ring, floor.
cyl('rim', 0, -H + 1, 0, 244, 4, 'raised')
cyl('rim-lip', 0, -H - 1.2, 0, 226, 1, 'line-strong')
cyl('slope', 0, -H - 1.8, 0, 218, 1, 'raised', 'y', { line: false })
cyl('floor-ring', 0, -H - 2.4, 0, 186, 1, 'line-strong')
cyl('floor-shade', 0, -H - 3, 0, 180, 1, 'muted', 'y', { line: false })
cyl('floor', 0, -H - 3.6, 0, 164, 1, 'sand')
export default {
  name: 'Shallow plate',
  parts,
  markers: [{ name: 'OPENING', at: [0, -H - 4.2, 0], dir: '-y' }],
}
