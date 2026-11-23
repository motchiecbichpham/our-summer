// #48 Jumper wires and half breadboard: white board with power rails and 30 x 10 holes, three bent jumper wires plugged in. Scale 2.5 units per mm.
import { builder } from './kit/helpers.mjs'
const { parts, box, rect, label } = builder()
const W = 205, D = 137, H = 21, p = 6.35
const bb = box('breadboard', 0, -H / 2, 0, W, H, D, 'raised')
const colX = (c) => 10 + c * p
const rows = []
for (let r = 0; r < 5; r++) rows.push(32 + r * p)
for (let r = 0; r < 5; r++) rows.push(74 + r * p)
for (const y of rows) for (let c = 0; c < 30; c++) rect(bb, 'top', colX(c), y, 2.6, 2.6, 'ink-2', 1, false)
rect(bb, 'top', 8, 65, W - 16, 4, 'line-strong', 1, false)
for (const [y0, top] of [[8, true], [D - 22, false]]) {
  rect(bb, 'top', 8, top ? y0 - 4 : y0 + 17, W - 16, 1.5, 'red-ink', 1, false)
  rect(bb, 'top', 8, top ? y0 + 17 : y0 - 4, W - 16, 1.5, 'glass', 1, false)
  for (const dy of [2, 9]) for (let g = 0; g < 5; g++) for (let i = 0; i < 5; i++) rect(bb, 'top', 16 + g * 38 + i * p, y0 + dy, 2.6, 2.6, 'ink-2', 1, false)
}
for (const [i, t] of ['A', 'E', 'F', 'J'].entries()) label(bb, 'top', 0, rows[[0, 4, 5, 9][i]] - 3, 9, 8, t, 4, 'muted')
for (const face of ['front', 'back']) rect(bb, face, 0, 4, W, 1.5, 'line-strong', 0.8, false)
rect(bb, 'bottom', 10, 10, W - 20, D - 20, 'sand', 1.5)
label(bb, 'bottom', 10, D / 2 - 14, W - 20, 16, '400 POINTS', 9)
label(bb, 'bottom', 10, D / 2 + 2, W - 20, 12, 'ADHESIVE BACK', 6, 'ink-2')
const hole = (c, r) => [-W / 2 + colX(c) + 1.3, -D / 2 + rows[r] + 1.3]
const jumper = (c1, c2, r, color, lift) => {
  const [x1, z] = hole(c1, r)
  const [x2] = hole(c2, r)
  for (const x of [x1, x2]) box('jumper-leg', x, -H - lift / 2, z, 4, lift, 4, color)
  box('jumper-span', (x1 + x2) / 2, -H - lift - 2, z, Math.abs(x2 - x1) + 4, 4, 4, color)
}
jumper(3, 9, 1, 'rust', 12)
jumper(12, 20, 3, 'green-3', 18)
jumper(6, 24, 7, 'amber', 24)
const archived = { name: 'Breadboard + jumpers', parts }

// ---- Simulation backfill (2026-11): archived model in archive/breadboard.mjs, sim facts in breadboard.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: hole pitch 6.35 → Hub PITCH. Uniform scale, same design.
const K = sim.PITCH / p
const base = sim.scaleSpec(archived, K)
const bbS = base.parts[0]
// Hole centre (column c, row r) on the scaled top face, from the archived constants.
const holeAt = (u, v) => sim.onFace(bbS, 'top', (u + 1.3) * K, (v + 1.3) * K)
const strips = [
  ...sim.socketRow({ row: 'A', names: Array.from({ length: 30 }, (_, c) => `C${c + 1}_AE`), start: holeAt(colX(0), rows[0]) }),
  ...sim.socketRow({ row: 'J', names: Array.from({ length: 30 }, (_, c) => `C${c + 1}_FJ`), start: holeAt(colX(0), rows[9]) }),
]
// Rails: top y0 = 8 (outer row dy 2 by the red line is +), bottom y0 = D - 22 (outer row dy 9 by the red line is +).
const rail = (name, y) => ({ name: `PIN_${name}`, at: holeAt(16, y), dir: '-y' })
const rails = [rail('RAIL_TOP_PLUS', 8 + 2), rail('RAIL_TOP_MINUS', 8 + 9), rail('RAIL_BOT_PLUS', D - 22 + 9), rail('RAIL_BOT_MINUS', D - 22 + 2)]
export default { name: archived.name, parts: base.parts, markers: [...strips, ...rails] }
