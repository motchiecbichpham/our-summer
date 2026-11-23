// #1 Arduino Uno: blue board on rubber feet, USB-B and barrel jack on the left edge.
import { boardKit } from './kit/board.mjs'
const k = boardKit()
const { parts, box, cyl, rect, disc, label, pcb, femaleHeader, maleUp, chip, smd, holes, solderRow } = k

const W = 206, D = 160, top = -11
for (const [x, z] of [[-88, -66], [88, -66], [-88, 66], [88, 66]]) cyl('foot', x, -3, z, 14, 6, 'tread')
const board = pcb('board', 0, top, 0, W, D, 'blue')
label(board, 'top', 110, 62, 70, 26, 'UNO', 14, 'ink-2')
label(board, 'top', 104, 88, 82, 14, 'ARDUINO', 8, 'ink-2')
label(board, 'top', 61, 13, 140, 10, 'DIGITAL (PWM ~)', 6, 'ink-2')
label(board, 'top', 63, 136, 60, 10, 'POWER', 6, 'ink-2')
label(board, 'top', 143, 136, 46, 10, 'ANALOG IN', 6, 'ink-2')
label(board, 'top', 160, 82, 22, 8, 'ON', 6, 'ink-2')
for (let i = 0; i < 5; i++) rect(board, 'top', 106, 106 + i * 5, 74 - i * 10, 1.5, 'line-strong', 1, false)
holes(board, 'top', W, D, 3, 10)

rect(board, 'bottom', 40, 40, 126, 80, 'sand', 1.5)
label(board, 'bottom', 40, 58, 126, 20, 'UNO R3', 12, 'ink')
label(board, 'bottom', 40, 80, 126, 14, 'MADE IN ITALY', 7, 'ink-2')
solderRow(board, 'bottom', 64, 7, 8)
solderRow(board, 'bottom', 122, 7, 6)
solderRow(board, 'bottom', 64, 149, 10)
solderRow(board, 'bottom', 144, 149, 8)
for (let i = 0; i < 14; i++) for (const y of [116, 128]) disc(board, 'bottom', 66 + i * 5.4, y, 3.5, 'gold', 1, false)

femaleHeader('digital-a', -42, -78, 10, top)
femaleHeader('digital-b', 38, -78, 8, top)
femaleHeader('power', -40, 70, 8, top)
femaleHeader('analog', 40, 70, 6, top)

const usb = box('usb-b', -88, top - 16.5, -35, 48, 33, 36, 'ink-2')
rect(usb, 'left', 6, 6, 24, 21, 'ink', 1, false)
rect(usb, 'left', 11, 12, 14, 8, 'line-strong', 1.2, false)
for (const face of ['top', 'front', 'back']) rect(usb, face, 0, 4, face === 'top' ? 48 : 48, 1.5, 'line-strong', 1, false)

const jack = box('dc-jack', -86, top - 16.5, 45, 44, 33, 28, 'tread')
disc(jack, 'left', 3, 6, 22, 'ink-2', 1)
disc(jack, 'left', 11, 14, 6, 'gold', 1.2, false)
for (let i = 0; i < 3; i++) rect(jack, 'top', 10 + i * 10, 4, 3, 20, 'ink-2', 1, false)

chip('mcu', 38, top, 40, 106, 24, { h: 9, text: 'ATMEGA328P', size: 7 })
chip('usb-chip', -34, top, -30, 22, 22, { h: 4, legs: 'quad' })
chip('regulator', -58, top, 15, 20, 14, { h: 8, legs: 'none' })
const crystal = box('crystal', 10, top - 4, -10, 24, 8, 10, 'ink-2')
rect(crystal, 'top', 3, 3, 18, 4, 'line-strong', 1, false)
for (const x of [-52, -30]) {
  cyl('capacitor', x, top - 10, 57, 16, 20, 'ink-2')
  cyl('capacitor-top', x, top - 20.5, 57, 10, 1.5, 'line-strong')
}
const reset = box('reset', -52, top - 4, -61, 18, 8, 16, 'ink-2')
disc(reset, 'top', 4, 3, 10, 'red-ink', 3)
maleUp('icsp', 78, -11, 2, top, { rows: 3, len: 14 })
box('led-on', 70, top - 2, 4, 7, 4, 5, 'green-3')
for (const [x, c] of [[-2, 'amber'], [10, 'amber'], [22, 'amber']]) box('led', x, top - 2, -50, 6, 4, 5, c)
for (const [x, z] of [[-10, 10], [30, -30], [60, -30], [-8, 60]]) smd(x, top, z)

const archived = { name: 'Arduino Uno', parts }

// ---- Simulation backfill (2026-11): archived model in archive/arduino-uno.mjs, sim facts in arduino-uno.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: header pitch 7.62 → Hub PITCH (uniform scale); LEDs get unique ids; the reset cap becomes a part.
const K = sim.PITCH / k.P
const { parts: P2 } = sim.scaleSpec(archived, K)
const hole = (id) => sim.onFace(sim.byId(P2, id), 'top', 3.8 * K, 3.8 * K) // first socket mouth of a femaleHeader
const names = JSON.parse(`["SCL","SDA","AREF","GND","D13","D12","D11","D10","D9","D8","D7","D6","D5","D4","D3","D2","D1","D0","NC","IOREF","RESET","3V3","5V","GND_2","GND_3","VIN","A0","A1","A2","A3","A4","A5"]`)
const pins = [
  ...sim.socketRow({ row: 'J1', names: names.slice(0, 10), start: hole('digital-a') }),
  ...sim.socketRow({ row: 'J2', names: names.slice(10, 18), start: hole('digital-b') }),
  ...sim.socketRow({ row: 'J3', names: names.slice(18, 26), start: hole('power') }),
  ...sim.socketRow({ row: 'J4', names: names.slice(26), start: hole('analog') }),
]
sim.renameIds(P2, 'led', ['led-l', 'led-tx', 'led-rx'])
const cap = sim.discToPart(P2, sim.byId(P2, 'reset'), (d) => d.disc, 'reset-cap')
const emit = (name, id) => ({ name, at: sim.topOf(sim.byId(P2, id)), dir: '-y', part: id })
export default {
  name: archived.name, parts: P2,
  markers: [...pins, emit('EMIT_L', 'led-l'), emit('EMIT_TX', 'led-tx'), emit('EMIT_RX', 'led-rx'), emit('EMIT_ON', 'led-on'),
    { name: 'PRESS_RESET', at: sim.topOf(cap), dir: '-y', part: 'reset-cap', travel: 2 }],
}
