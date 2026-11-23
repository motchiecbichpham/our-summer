// #18 Water level sensor: long red strip of exposed traces, LED and 3 pins at the head. Scale 3 units per mm.
import { boardKit } from './kit/board.mjs'
const k = boardKit(3)
const { parts, box, cyl, rect, disc, label, pcb, maleUp, chip, smd } = k
const W = 186, D = 60, top = -11
for (const [x, z] of [[-80, -20], [80, -20], [-80, 20], [80, 20]]) cyl('foot', x, -3, z, 12, 6, 'tread')
const b = pcb('board', 0, top, 0, W, D, 'red')
rect(b, 'top', 6, 6, 4, D - 12, 'gold', 1, false)
rect(b, 'top', 124, 6, 4, D - 12, 'gold', 1, false)
for (let i = 0; i < 9; i++) rect(b, 'top', i % 2 ? 14 : 6, 7 + i * 5.4, 118, 2.4, 'gold', 1, false)
for (let i = 0; i < 6; i++) label(b, 'top', 4 + i * 20, D - 12, 18, 8, ['', '1', '2', '3', '4', 'CM'][i], 5, 'ink-2')
for (const [x, y, d] of [[30, 16, 12], [80, 32, 16]]) disc(b, 'top', x, y, d, 'glass', 4)
box('led', 52, top - 2, -16, 7, 4, 6, 'red-ink')
smd(52, top, 2)
chip('transistor', 62, top, 16, 10, 8, { h: 3, legs: 'none' })
maleUp('pins', 74, -11.4, 3, top, { alongX: false })
label(b, 'top', 140, 4, 40, 8, 'S + -', 5, 'ink-2')
label(b, 'bottom', 0, 14, W, 16, 'WATER LEVEL', 8)
label(b, 'bottom', 0, 30, W, 12, 'DIP THE TRACES', 5, 'ink-2')
const archived = { name: 'Water level', parts }

// ---- Simulation backfill (2026-11): archived model in archive/water-level.mjs, sim facts in water-level.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: pin pitch 7.62 → Hub PITCH (uniform scale from 3 units/mm). Pins run along z: S at the back.
const K = sim.PITCH / k.P
let { parts: P2 } = sim.scaleSpec(archived, K)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin', { row: 'J1', names: ['S', 'VCC', 'GND'], along: '+z', dir: '-y' })
P2 = [...j1.parts, ...j1.row.parts]
const bS = sim.byId(P2, 'board')
export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers, { name: 'SENSE', at: sim.onFace(bS, 'top', 66 * K, 30 * K), dir: '-y' }, { name: 'EMIT_PWR', at: sim.topOf(sim.byId(P2, 'led')), dir: '-y', part: 'led' }],
}
