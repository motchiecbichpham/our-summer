// #10 BH1750 (GY-302): blue breakout with a lux sensor window, two mounting holes, 5 pins.
import { sensorModule } from './kit/module.mjs'
const { k, board, top } = sensorModule({
  W: 84, D: 111, color: 'blue', pins: ['VCC', 'GND', 'SCL', 'SDA', 'ADD'], holes: [[-25, -40.5], [25, -40.5]],
  smd: [[-24, 12], [22, 12], [24, -12], [-6, 24]], code: 'GY-302', note: 'LIGHT LUX',
})
const { parts, rect, label, chip } = k
const s = chip('sensor', 0, top, -14, 26, 18, { h: 6 })
rect(s, 'top', 6, 5, 14, 8, 'glass', 1)
label(board, 'top', 22, 60, 40, 8, 'BH1750', 5, 'ink-2')
chip('regulator', 0, top, -36, 18, 10, { h: 6, legs: 'none' })
const archived = { name: 'BH1750', parts }

// ---- Simulation backfill (2026-11): archived model in archive/bh1750.mjs, sim facts in bh1750.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: header pitch 15.24 → Hub PITCH (uniform scale from 6 units/mm); pins rebuilt with headerRow.
const K = sim.PITCH / (2.54 * 6)
let { parts: P2 } = sim.scaleSpec(archived, K)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin', { row: 'J1', names: ["VCC","GND","SCL","SDA","ADDR"], along: '+x', dir: '+y' })
P2 = [...j1.parts, ...j1.row.parts]

export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers,
    { name: 'SENSE', at: sim.topOf(sim.byId(P2, 'sensor')), dir: '-y' }],
}
