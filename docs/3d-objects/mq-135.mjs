// #14 MQ-135 air quality sensor module (same body as MQ-2, mint board, rust ring to tell them apart).
import { gasModule } from './kit/gas.mjs'
const m = gasModule({ code: 'MQ-135', note: 'AIR QUALITY', color: 'mint', ring: 'rust' })
const archived = { name: 'MQ-135', parts: m.parts }

// ---- Simulation backfill (2026-11): archived model in archive/mq-135.mjs, sim facts in mq-135.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: header pitch 10.16 → Hub PITCH (uniform scale from 4 units/mm); pins rebuilt with headerRow.
const K = sim.PITCH / (2.54 * 4)
let { parts: P2 } = sim.scaleSpec(archived, K)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin', { row: 'J1', names: ["VCC","GND","DO","AO"], along: '+x', dir: '+y' })
P2 = [...j1.parts, ...j1.row.parts]
sim.renameIds(P2, 'led', ['led-pwr', 'led-do'])
export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers,
    { name: 'SENSE', at: sim.topOf(sim.byId(P2, 'mesh')), dir: '-y' },
    { name: 'KNOB', at: sim.topOf(sim.byId(P2, 'trimmer')), dir: '-y', part: 'trimmer', range: [0,270] },
    { name: 'EMIT_PWR', at: sim.topOf(sim.byId(P2, 'led-pwr')), dir: '-y', part: 'led-pwr' },
    { name: 'EMIT_DO', at: sim.topOf(sim.byId(P2, 'led-do')), dir: '-y', part: 'led-do' }],
}
