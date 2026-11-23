// #19 Flame sensor module: dark IR receiver LED standing at the back, LM393, trimmer, 4 pins. Scale 4 units per mm.
import { sensorModule } from './kit/module.mjs'
const m = sensorModule({ s: 4, W: 128, D: 64, color: 'blue', pins: ['AO', 'GND', 'VCC', 'DO'], code: 'FLAME', note: 'IR 760-1100 NM', holes: [[-52, -20]] })
const { box, cyl, label, top, pot, led, chip, board } = m
for (const x of [-5, 5]) box('leg', 40 + x, top - 8, -16, 3, 16, 3, 'gold')
cyl('ir-flange', 40, top - 16 - 2, -16, 24, 4, 'tread')
cyl('ir-body', 40, top - 20 - 12, -16, 20, 24, 'ink')
cyl('ir-dome', 40, top - 44 - 3, -16, 14, 6, 'ink')
pot(-20, -12)
led(-48, 10, 'red-ink')
led(-38, 10, 'green-3')
chip('lm393', 6, top, 6, 22, 12, { h: 4 })
label(board, 'top', 86, 30, 40, 8, 'FIRE', 5, 'ink-2')
const archived = { name: 'Flame sensor', parts: m.parts }

// ---- Simulation backfill (2026-11): archived model in archive/flame-sensor.mjs, sim facts in flame-sensor.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: header pitch 10.16 → Hub PITCH (uniform scale from 4 units/mm); pins rebuilt with headerRow.
const K = sim.PITCH / (2.54 * 4)
let { parts: P2 } = sim.scaleSpec(archived, K)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin', { row: 'J1', names: ["AO","GND","VCC","DO"], along: '+x', dir: '+y' })
P2 = [...j1.parts, ...j1.row.parts]
sim.renameIds(P2, 'led', ['led-pwr', 'led-do'])
export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers,
    { name: 'SENSE', at: sim.topOf(sim.byId(P2, 'ir-dome')), dir: '-y' },
    { name: 'KNOB', at: sim.topOf(sim.byId(P2, 'trimmer')), dir: '-y', part: 'trimmer', range: [0,270] },
    { name: 'EMIT_PWR', at: sim.topOf(sim.byId(P2, 'led-pwr')), dir: '-y', part: 'led-pwr' },
    { name: 'EMIT_DO', at: sim.topOf(sim.byId(P2, 'led-do')), dir: '-y', part: 'led-do' }],
}
