// #11 PIR motion sensor (HC-SR501): green board, white stepped Fresnel dome, TIME and SENS trimmers, 3 pins. Scale 4 units per mm.
import { sensorModule } from './kit/module.mjs'
const m = sensorModule({ s: 4, W: 150, D: 104, color: 'green', pins: ['VCC', 'OUT', 'GND'], code: 'HC-SR501', note: 'PIR MOTION', holes: [[-62, -40], [62, -40]], smd: [[-60, 30], [36, 34]] })
const { box, cyl, rect, label, top, pot, board } = m
const base = box('dome-base', 0, top - 5, -6, 84, 10, 84, 'raised')
for (const face of ['front', 'back', 'left', 'right']) rect(base, face, 4, 3, 76, 1.5, 'line-strong', 0.8, false)
let y = top - 10
for (const [dia, len] of [[80, 18], [70, 14], [56, 11], [38, 8], [20, 5]]) {
  cyl('dome', 0, y - len / 2 + 1, -6, dia, len, 'raised')
  y -= len
}
pot(-60, -16)
pot(60, -16)
label(board, 'top', 2, 64, 30, 10, 'TIME', 5, 'ink-2')
label(board, 'top', 118, 64, 30, 10, 'SENS', 5, 'ink-2')
const jumper = box('jumper', 58, top - 5, 22, 12, 10, 18, 'amber')
rect(jumper, 'top', 3, 3, 6, 12, 'gold', 1, false)
const archived = { name: 'PIR', parts: m.parts }

// ---- Simulation backfill (2026-11): archived model in archive/pir.mjs, sim facts in pir.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: header pitch 10.16 → Hub PITCH (uniform scale from 4 units/mm); pins rebuilt with headerRow.
const K = sim.PITCH / (2.54 * 4)
let { parts: P2 } = sim.scaleSpec(archived, K)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin', { row: 'J1', names: ["VCC","OUT","GND"], along: '+x', dir: '+y' })
P2 = [...j1.parts, ...j1.row.parts]
sim.renameIds(P2, 'trimmer', ['trimmer-time', 'trimmer-sens'])
const domeTop = P2.filter((p) => p.id === 'dome').sort((a, b) => sim.topOf(a)[1] - sim.topOf(b)[1])[0]
export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers,
    { name: 'SENSE', at: sim.topOf(domeTop), dir: '-y' },
    { name: 'KNOB_TIME', at: sim.topOf(sim.byId(P2, 'trimmer-time')), dir: '-y', part: 'trimmer-time', range: [0,270] },
    { name: 'KNOB_SENS', at: sim.topOf(sim.byId(P2, 'trimmer-sens')), dir: '-y', part: 'trimmer-sens', range: [0,270] }],
}
