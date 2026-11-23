// #40 IR transmitter module (KY-005): sand board, clear-blue IR LED standing up, colour-banded resistor, 3 pins. Scale 4 units per mm.
import { sensorModule } from './kit/module.mjs'
const m = sensorModule({ s: 4, W: 100, D: 64, color: 'sand', pins: ['S', '+', '-'], code: 'KY-005', note: 'IR 940 NM', holes: [[-38, -20]] })
const { box, cyl, rect, label, top, board } = m
for (const x of [-5, 5]) box('leg', 20 + x, top - 8, -10, 3, 16, 3, 'gold')
cyl('ir-flange', 20, top - 16 - 2, -10, 24, 4, 'glass')
cyl('ir-body', 20, top - 20 - 12, -10, 20, 24, 'glass')
cyl('ir-dome', 20, top - 44 - 3, -10, 14, 6, 'glass')
const res = box('resistor', -16, top - 5, -6, 30, 10, 10, 'amber')
for (const [x, c] of [[6, 'rust'], [11, 'ink'], [16, 'red-ink'], [23, 'gold']]) { rect(res, 'top', x, 0, 3, 10, c, 1, false); rect(res, 'front', x, 0, 3, 10, c, 1, false) }
label(board, 'top', 56, 26, 40, 8, 'IR LED', 5, 'ink-2')
const archived = { name: 'IR transmitter', parts: m.parts }

// ---- Simulation backfill (2026-11): archived model in archive/ir-transmitter.mjs, sim facts in ir-transmitter.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: header pitch 10.16 → Hub PITCH (uniform scale from 4 units/mm); pins rebuilt with headerRow.
const K = sim.PITCH / (2.54 * 4)
let { parts: P2 } = sim.scaleSpec(archived, K)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin', { row: 'J1', names: ["S","VCC","GND"], along: '+x', dir: '+y' })
P2 = [...j1.parts, ...j1.row.parts]

export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers,
    { name: 'EMIT', at: sim.topOf(sim.byId(P2, 'ir-dome')), dir: '-y', part: 'ir-body' }],
}
