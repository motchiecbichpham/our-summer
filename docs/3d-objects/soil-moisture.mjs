// #16 Soil moisture probe (YL-69): two gold-striped prongs pushed into a terracotta pot of soil, 2 pins on top. Scale 3 units per mm.
import { builder } from './kit/helpers.mjs'
const { parts, box, rect, disc, label } = builder()
const pot = box('pot', 0, -35, 0, 130, 70, 90, 'rust')
rect(pot, 'top', 6, 6, 118, 78, 'ink-2', 1.5)
for (const [x, y] of [[20, 20], [80, 50], [100, 18], [40, 60]]) disc(pot, 'top', x, y, 6, 'muted', 2, false)
for (const face of ['front', 'back']) rect(pot, face, 0, 8, 130, 3, 'red-ink', 1, false)
for (const face of ['left', 'right']) rect(pot, face, 0, 8, 90, 3, 'red-ink', 1, false)
label(pot, 'front', 0, 30, 130, 14, 'SOIL', 8, 'raised')
disc(pot, 'bottom', 55, 35, 20, 'ink-2', 1)
for (const x of [-17, 17]) {
  const p = box('prong', x, -70 - 40, 0, 16, 80, 5, 'blue')
  for (const face of ['front', 'back']) rect(p, face, 4, 0, 8, 74, 'gold', 1, false)
}
const head = box('head', 0, -150 - 25, 0, 60, 50, 5, 'blue')
label(head, 'front', 0, 22, 60, 12, 'MOIST', 6)
for (const x of [14, 36]) disc(head, 'front', x, 6, 9, 'gold', 1)
label(head, 'back', 0, 22, 60, 12, 'YL-69', 6)
box('header', 0, -200 - 4, 0, 16, 8, 8, 'tread')
for (const x of [-4, 4]) box('pin', x, -208 - 9 + 1, 0, 2.6, 18, 2.6, 'gold')
const archived = { name: 'Soil moisture', parts }

// ---- Simulation backfill (2026-11): archived model in archive/soil-moisture.mjs, sim facts in soil-moisture.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: the two probe pins were 8 apart; scaled so they sit at Hub PITCH (x1.25, close to the Hub 3.94 units/mm).
const K = sim.PITCH / 8
let { parts: P2 } = sim.scaleSpec(archived, K)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin', { row: 'J1', names: ['P1', 'P2'], along: '+x', dir: '-y' })
P2 = [...j1.parts, ...j1.row.parts]
const potS = sim.byId(P2, 'pot')
export default { name: archived.name, parts: P2, markers: [...j1.row.markers, { name: 'SENSE', at: sim.onFace(potS, 'top', potS.box[3] / 2, potS.box[5] / 2), dir: '-y' }] }
