// #23 RFID RC522 reader: blue board with a printed antenna loop, MFRC522 chip, 8 pins, and a blue key tag beside it. Scale 3 units per mm.
import { sensorModule } from './kit/module.mjs'
const m = sensorModule({ s: 3, W: 180, D: 120, color: 'blue', pins: ['SDA', 'SCK', 'MOSI', 'MISO', 'IRQ', 'GND', 'RST', '3.3V'], code: 'RC522', note: 'RFID 13.56 MHZ', holes: [[-80, -50], [80, -50], [-80, 30], [80, 30]], smd: [[-30, 30], [-50, 30]] })
const { box, rect, disc, label, top, chip, board } = m
for (let r = 0; r < 3; r++) {
  const x = 24 + r * 7, y = 8 + r * 7, w = 132 - r * 14, h = 64 - r * 14
  rect(board, 'top', x, y, w, 2, 'gold', 1, false)
  rect(board, 'top', x, y + h, w, 2, 'gold', 1, false)
  rect(board, 'top', x, y, 2, h, 'gold', 1, false)
  rect(board, 'top', x + w, y, 2, h + 2, 'gold', 1, false)
}
label(board, 'top', 60, 30, 60, 10, 'RFID-RC522', 5, 'ink-2')
chip('mfrc522', 30, top, 30, 18, 18, { h: 3, legs: 'quad' })
const xt = box('crystal', 58, top - 2, 30, 14, 4, 8, 'raised')
rect(xt, 'top', 2, 2, 10, 4, 'line-strong', 1, false)
const tag = box('key-tag', 160, -6, 0, 70, 12, 96, 'blue')
disc(tag, 'top', 25, 8, 20, 'ink', 1.2)
rect(tag, 'top', 10, 40, 50, 46, 'glass', 1)
label(tag, 'top', 10, 56, 50, 14, 'KEY', 7, 'raised')
label(tag, 'bottom', 0, 40, 70, 14, 'UID', 6, 'ink-2')
const archived = { name: 'RFID RC522', parts: m.parts }

// ---- Simulation backfill (2026-11): archived model in archive/rfid-rc522.mjs, sim facts in rfid-rc522.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: header pitch 7.62 → Hub PITCH (uniform scale from 3 units/mm); pins rebuilt with headerRow.
const K = sim.PITCH / (2.54 * 3)
let { parts: P2 } = sim.scaleSpec(archived, K)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin', { row: 'J1', names: ["SDA","SCK","MOSI","MISO","IRQ","GND","RST","3V3"], along: '+x', dir: '+y' })
P2 = [...j1.parts, ...j1.row.parts]

export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers,
    { name: 'SENSE', at: sim.onFace(sim.byId(P2, 'board'), 'top', 90 * K, 40 * K), dir: '-y' }],
}
