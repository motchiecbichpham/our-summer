// #8 BMP280 (GY-BMP280): violet breakout, tiny metal pressure sensor with a vent hole, 6 pins.
import { sensorModule } from './kit/module.mjs'
const { k, board, top } = sensorModule({
  W: 96, D: 69, color: 'violet', pins: ['VCC', 'GND', 'SCL', 'SDA', 'CSB', 'SDO'],
  smd: [[-26, 0], [22, -22], [24, 0], [34, -10]], code: 'GY-BMP280', note: 'AIR PRESSURE',
})
const { parts, box, rect, disc, label, chip } = k
const sensor = box('sensor', 0, top - 4, -10, 18, 8, 14, 'raised')
rect(sensor, 'top', 2, 2, 14, 10, 'line-strong', 0.8)
disc(sensor, 'top', 3, 3, 4, 'ink', 1, false)
label(board, 'top', 26, 34, 44, 8, 'BMP280', 5, 'ink-2')
chip('regulator', -26, top, -12.5, 18, 10, { h: 6, legs: 'none' })
const archived = { name: 'BMP280', parts }

// ---- Simulation backfill (2026-11): archived model in archive/bmp280.mjs, sim facts in bmp280.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: header pitch 15.24 → Hub PITCH (uniform scale from 6 units/mm); pins rebuilt with headerRow.
const K = sim.PITCH / (2.54 * 6)
let { parts: P2 } = sim.scaleSpec(archived, K)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin', { row: 'J1', names: ["VCC","GND","SCL","SDA","CSB","SDO"], along: '+x', dir: '+y' })
P2 = [...j1.parts, ...j1.row.parts]

export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers,
    { name: 'SENSE', at: sim.topOf(sim.byId(P2, 'sensor')), dir: '-y' }],
}
