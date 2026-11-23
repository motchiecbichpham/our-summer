// #31 Relay module (1 channel, 5 V): blue SRD relay cube, screw terminal NO/COM/NC, status LEDs, 3 pins. Scale 4 units per mm.
import { sensorModule } from './kit/module.mjs'
const m = sensorModule({ s: 4, W: 200, D: 104, color: 'mint', pins: ['DC+', 'DC-', 'IN'], code: 'RELAY 1CH', note: '5V COIL 10A CONTACT', holes: [[-88, -40], [-88, 40], [88, 40]], smd: [[40, 18], [52, 18]] })
const { box, rect, label, top, led, chip, terminal, board } = m
const relay = box('relay', -14, top - 31, -10, 76, 62, 60, 'blue')
label(relay, 'top', 0, 14, 76, 12, 'SRD-05VDC', 6)
label(relay, 'top', 0, 28, 76, 10, 'SL-C', 6, 'ink-2')
label(relay, 'front', 0, 18, 76, 12, '10A 250VAC', 6)
label(relay, 'front', 0, 32, 76, 10, '10A 30VDC', 5, 'ink-2')
for (const face of ['left', 'right', 'back']) rect(relay, face, 6, 52, (face === 'back' ? 76 : 60) - 12, 2, 'line-strong', 0.8, false)
terminal(76, -10, 3, false, 'green-2')
for (const [i, t] of ['NC', 'COM', 'NO'].entries()) label(board, 'top', 150, 24 + i * 20, 22, 8, t, 5, 'ink-2')
led(-70, 30, 'red-ink')
led(-58, 30, 'green-3')
chip('transistor', 46, top, 34, 12, 8, { h: 4, legs: 'none' })
box('diode', 30, top - 2, 34, 14, 4, 5, 'ink-2')
const archived = { name: 'Relay', parts: m.parts }

// ---- Simulation backfill (2026-11): archived model in archive/relay.mjs, sim facts in relay.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: header pitch 10.16 → Hub PITCH (uniform scale from 4 units/mm); pins rebuilt with headerRow.
const K = sim.PITCH / (2.54 * 4)
let { parts: P2 } = sim.scaleSpec(archived, K)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin', { row: 'J1', names: ["DC+","DC-","IN"], along: '+x', dir: '+y' })
P2 = [...j1.parts, ...j1.row.parts]
sim.renameIds(P2, 'led', ['led-pwr', 'led-in'])
// Screw terminal NC / COM / NO from back to front; the wire holes face the board edge (+x).
const term = sim.byId(P2, 'terminal')
const [tx, ty, tz, tw, th, td] = term.box
const screw = ['NC', 'COM', 'NO'].map((n, i) => ({ name: `PIN_${n}`, at: [tx + tw / 2, ty + th / 4, tz - td / 2 + ((i + 0.5) * td) / 3], dir: '+x' }))
export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers,
    ...screw,
    { name: 'EMIT_PWR', at: sim.topOf(sim.byId(P2, 'led-pwr')), dir: '-y', part: 'led-pwr' },
    { name: 'EMIT_IN', at: sim.topOf(sim.byId(P2, 'led-in')), dir: '-y', part: 'led-in' }],
}
