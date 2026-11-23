// #42 LoRa module (Ra-02, SX1278 433 MHz): violet breakout, shielded can, spring antenna, 8 pins. Scale 6 units per mm.
import { sensorModule } from './kit/module.mjs'
import { coil } from './kit/socket.mjs'
const m = sensorModule({ W: 128, D: 112, color: 'violet', pins: ['3V3', 'GND', 'MISO', 'MOSI', 'SCK', 'NSS', 'RST', 'DIO0'], code: 'RA-02', note: 'LORA 433 MHZ', holes: [[-52, -44]] })
const { box, rect, label, top, k } = m
const can = box('can', -4, top - 6, -16, 96, 12, 68, 'raised')
rect(can, 'top', 4, 4, 88, 60, 'line-strong', 0.8)
label(can, 'top', 0, 16, 96, 14, 'RA-02', 9)
label(can, 'top', 0, 32, 96, 12, 'SX1278 LORA', 6, 'ink-2')
label(can, 'top', 0, 44, 96, 10, '433 MHZ', 5, 'muted')
coil(k, 52, top, -40, 9, 22)
const archived = { name: 'LoRa', parts: m.parts }

// ---- Simulation backfill (2026-11): archived model in archive/lora.mjs, sim facts in lora.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: header pitch 15.24 → Hub PITCH (uniform scale from 6 units/mm); pins rebuilt with headerRow.
const K = sim.PITCH / (2.54 * 6)
let { parts: P2 } = sim.scaleSpec(archived, K)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin', { row: 'J1', names: ["3V3","GND","MISO","MOSI","SCK","NSS","RST","DIO0"], along: '+x', dir: '+y' })
P2 = [...j1.parts, ...j1.row.parts]

export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers],
}
