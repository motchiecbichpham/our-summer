// #41 Bluetooth HC-05: blue carrier board with the green radio module and its gold antenna, pairing button, 6 pins. Scale 4 units per mm.
import { sensorModule } from './kit/module.mjs'
const m = sensorModule({ s: 4, W: 148, D: 72, color: 'blue', pins: ['STATE', 'RXD', 'TXD', 'GND', 'VCC', 'EN'], code: 'HC-05', note: 'BLUETOOTH 2.0', smd: [[-56, 8], [-44, 8]] })
const { box, rect, disc, label, top, led, chip, k } = m
const mod = k.pcb('radio', 12, top - 4, -10, 108, 52, 'green', 4)
chip('bt-chip', -6, top - 4, -10, 22, 22, { h: 3, legs: 'quad' })
for (let i = 0; i < 6; i++) rect(mod, 'top', 70 + i * 6, i % 2 ? 6 : 12, 3, 34, 'gold', 1, false)
label(mod, 'top', 0, 40, 60, 10, 'BLUETOOTH', 5, 'ink-2')
const btn = box('button', -60, top - 3, -18, 14, 6, 14, 'raised')
disc(btn, 'top', 3, 3, 8, 'ink', 3)
led(-60, -2, 'red-ink')
const archived = { name: 'Bluetooth HC-05', parts: m.parts }

// ---- Simulation backfill (2026-11): archived model in archive/hc-05.mjs, sim facts in hc-05.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: header pitch 10.16 → Hub PITCH (uniform scale from 4 units/mm); pins rebuilt with headerRow.
const K = sim.PITCH / (2.54 * 4)
let { parts: P2 } = sim.scaleSpec(archived, K)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin', { row: 'J1', names: ["STATE","RXD","TXD","GND","VCC","EN"], along: '+x', dir: '+y' })
P2 = [...j1.parts, ...j1.row.parts]
const cap = sim.discToPart(P2, sim.byId(P2, 'button'), (d) => d.disc, 'btn-cap')
export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers,
    { name: 'EMIT_STATE', at: sim.topOf(sim.byId(P2, 'led')), dir: '-y', part: 'led' },
    { name: 'PRESS', at: sim.topOf(cap), dir: '-y', part: 'btn-cap', travel: 2 }],
}
