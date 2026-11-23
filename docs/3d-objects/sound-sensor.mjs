// #20 Sound sensor module: electret microphone capsule, multi-turn gain trimmer, 4 pins. Scale 4 units per mm.
import { sensorModule } from './kit/module.mjs'
const m = sensorModule({ s: 4, W: 136, D: 64, color: 'violet', pins: ['AO', 'GND', 'VCC', 'DO'], code: 'SOUND', note: 'MIC + LM393', holes: [[56, -20]] })
const { box, cyl, rect, disc, label, top, led, chip, board } = m
cyl('mic', -44, top - 14, -6, 40, 28, 'raised')
cyl('mic-felt', -44, top - 28.5, -6, 34, 1.5, 'ink-2')
const trim = box('gain', 14, top - 10, -12, 40, 20, 18, 'blue')
disc(trim, 'top', 2, 4, 10, 'gold', 3)
rect(trim, 'front', 4, 4, 32, 2, 'line-strong', 1, false)
label(board, 'top', 64, 4, 40, 8, 'GAIN', 5, 'ink-2')
led(44, 6, 'red-ink')
led(54, 6, 'green-3')
chip('lm393', 14, top, 12, 22, 12, { h: 4 })
const archived = { name: 'Sound sensor', parts: m.parts }

// ---- Simulation backfill (2026-11): archived model in archive/sound-sensor.mjs, sim facts in sound-sensor.sim.json ----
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
    { name: 'SENSE', at: sim.topOf(sim.byId(P2, 'mic-felt')), dir: '-y' },
    { name: 'KNOB', at: sim.topOf(sim.byId(P2, 'gain')), dir: '-y', part: 'gain', range: [0,9000] },
    { name: 'EMIT_PWR', at: sim.topOf(sim.byId(P2, 'led-pwr')), dir: '-y', part: 'led-pwr' },
    { name: 'EMIT_DO', at: sim.topOf(sim.byId(P2, 'led-do')), dir: '-y', part: 'led-do' }],
}
