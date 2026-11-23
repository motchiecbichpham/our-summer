// #22 MPU6050 (GY-521): blue breakout with the 6-axis motion chip and printed X/Y axes, 8 pins. Scale 6 units per mm.
import { sensorModule } from './kit/module.mjs'
const m = sensorModule({ W: 128, D: 96, color: 'blue', pins: ['VCC', 'GND', 'SCL', 'SDA', 'XDA', 'XCL', 'AD0', 'INT'], code: 'GY-521', note: 'MPU6050 TILT', holes: [[-52, -36], [52, -36]], smd: [[-30, -34], [30, -34], [-36, 6]] })
const { rect, label, top, led, chip, board } = m
chip('mpu', 0, top, -12, 24, 24, { h: 5, legs: 'quad', text: 'MPU', size: 5 })
chip('regulator', -36, top, -14, 16, 10, { h: 6, legs: 'none' })
led(36, 6, 'red-ink')
rect(board, 'top', 86, 14, 22, 2.5, 'ink-2', 1, false)
rect(board, 'top', 86, 14, 2.5, 22, 'ink-2', 1, false)
label(board, 'top', 106, 8, 12, 12, 'X', 6, 'ink-2')
label(board, 'top', 82, 34, 12, 12, 'Y', 6, 'ink-2')
const archived = { name: 'MPU6050', parts: m.parts }

// ---- Simulation backfill (2026-11): archived model in archive/mpu6050.mjs, sim facts in mpu6050.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: header pitch 15.24 → Hub PITCH (uniform scale from 6 units/mm); pins rebuilt with headerRow.
const K = sim.PITCH / (2.54 * 6)
let { parts: P2 } = sim.scaleSpec(archived, K)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin', { row: 'J1', names: ["VCC","GND","SCL","SDA","XDA","XCL","AD0","INT"], along: '+x', dir: '+y' })
P2 = [...j1.parts, ...j1.row.parts]

export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers,
    { name: 'SENSE', at: sim.topOf(sim.byId(P2, 'mpu')), dir: '-y' },
    { name: 'EMIT_PWR', at: sim.topOf(sim.byId(P2, 'led')), dir: '-y', part: 'led' }],
}
