// #5 Raspberry Pi 4 Model B: green board on brass standoffs, USB and Ethernet on the right, power and HDMI on the front.
import { boardKit } from './kit/board.mjs'
const k = boardKit(3)
const { parts, box, cyl, rect, disc, label, pcb, maleUp, chip, smd, holes, solderRow, P } = k

const W = 255, D = 168, top = -13
for (const [x, z] of [[-115, -72], [59, -72], [-115, 72], [59, 72]]) cyl('standoff', x, -4, z, 14, 8, 'gold')
const board = pcb('board', 0, top, 0, W, D, 'pcb')
for (const [x, y] of [[5.5, 5.5], [179.5, 5.5], [5.5, 149.5], [179.5, 149.5]]) {
  disc(board, 'top', x, y, 13, 'gold', 1)
  disc(board, 'top', x + 4, y + 4, 5, 'ink', 1.2, false)
}
label(board, 'top', 26, 100, 120, 12, 'RASPBERRY PI 4', 8)
label(board, 'top', 26, 112, 120, 10, 'MODEL B', 6, 'ink-2')
for (let i = 0; i < 4; i++) rect(board, 'top', 150, 96 + i * 5, 40 - i * 8, 1.5, 'green-2', 1, false)

maleUp('gpio', -110, -80, 20, top, { rows: 2 })
label(board, 'top', 17, 22, 60, 8, 'GPIO 40', 5, 'ink-2')
maleUp('poe', 50, -77, 2, top, { rows: 2, len: 12 })

const eth = box('ethernet', 100, top - 20, -52, 63, 40, 48, 'raised')
rect(eth, 'right', 8, 6, 32, 26, 'ink', 1, false)
rect(eth, 'right', 18, 6, 12, 6, 'ink-2', 1.2, false)
disc(eth, 'right', 3, 3, 6, 'green-3', 1)
disc(eth, 'right', 39, 3, 6, 'amber', 1)
for (const face of ['top', 'front', 'back']) rect(eth, face, 0, 6, 63, 1.5, 'line-strong', 0.8, false)
rect(eth, 'left', 0, 0, 48, 40, 'line-strong', 1)

for (const [z, tongue] of [[0, 'ink-2'], [50, 'blue']]) {
  const usb = box('usb-a', 103, top - 24, z, 57, 48, 40, 'raised')
  for (const y of [6, 28]) {
    rect(usb, 'right', 6, y, 28, 14, 'ink', 1, false)
    rect(usb, 'right', 9, y + 2, 22, 5, tongue, 1.2, false)
  }
  for (const face of ['top', 'front', 'back']) rect(usb, face, 0, 6, 57, 1.5, 'line-strong', 0.8, false)
  rect(usb, 'left', 0, 0, 40, 48, 'line-strong', 1)
}

const usbc = box('usb-c', -95, top - 5, 80, 27, 10, 22, 'raised')
rect(usbc, 'front', 4, 3, 19, 4, 'ink', 1, false)
for (const x of [-60, -35]) {
  const h = box('micro-hdmi', x, top - 5, 80, 20, 10, 22, 'raised')
  rect(h, 'front', 3, 3, 14, 4, 'ink', 1, false)
}
label(board, 'top', 14, 136, 50, 8, 'POWER', 5, 'ink-2')
label(board, 'top', 60, 136, 58, 8, 'HDMI 0  1', 5, 'ink-2')
const audio = box('audio', 0, top - 9, 76, 21, 18, 30, 'tread')
disc(audio, 'front', 4, 3, 13, 'ink-2', 1)
disc(audio, 'front', 8, 7, 5, 'gold', 1.2, false)

const cam = box('camera-port', 40, top - 5, 60, 50, 10, 8, 'raised')
rect(cam, 'top', 3, 2, 44, 4, 'tread', 1, false)
const disp = box('display-port', -110, top - 5, 0, 8, 10, 50, 'raised')
rect(disp, 'top', 2, 3, 4, 44, 'tread', 1, false)

const cpu = box('cpu', -20, top - 3, -10, 45, 6, 45, 'raised')
rect(cpu, 'top', 3, 3, 39, 39, 'line-strong', 0.8)
label(cpu, 'top', 0, 12, 45, 10, 'BCM2711', 6)
label(cpu, 'top', 0, 22, 45, 10, '1.5 GHZ', 5, 'ink-2')
chip('ram', 32, top, -10, 40, 30, { h: 4, legs: 'none', text: '4 GB', size: 6 })
const wifi = box('wifi', -78, top - 2, -42, 30, 4, 22, 'raised')
label(wifi, 'top', 0, 6, 30, 10, 'WIFI', 5, 'ink-2')
chip('usb-hub', 60, top, 25, 18, 18, { h: 3, legs: 'quad' })
chip('pmic', -70, top, 40, 16, 16, { h: 3, legs: 'quad' })
box('led-power', -122, top - 2, 60, 6, 4, 5, 'red-ink')
box('led-act', -122, top - 2, 50, 6, 4, 5, 'green-3')
for (const [x, z] of [[-45, 30], [-30, 40], [10, 30], [20, 40], [-90, 10]]) smd(x, top, z)

const sd = box('microsd-slot', -114, -5.5, 0, 34, 5, 34, 'raised')
rect(sd, 'bottom', 4, 4, 26, 26, 'line-strong', 1)
const card = box('microsd-card', -132, -6, 0, 10, 3, 30, 'ink-2')
label(card, 'top', 0, 4, 10, 22, 'SD', 5, 'muted')
rect(board, 'bottom', 70, 50, 120, 70, 'sand', 1.5)
label(board, 'bottom', 70, 64, 120, 16, 'RASPBERRY PI 4', 9)
label(board, 'bottom', 70, 82, 120, 12, 'MODEL B  4GB', 6, 'ink-2')
for (let r = 0; r < 2; r++) solderRow(board, 'bottom', 19, 150.4 + r * P, 20)

const archived = { name: 'Raspberry Pi', parts }

// ---- Simulation backfill (2026-11): archived model in archive/raspberry-pi.mjs, sim facts in raspberry-pi.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: GPIO pitch 7.62 → Hub PITCH (uniform scale). Pin 1 is the inner row at the end away from the USB ports (-x).
const K = sim.PITCH / P
let { parts: P2 } = sim.scaleSpec(archived, K)
const gpio = new Set(P2.filter((p) => p.id === 'pin').slice(0, 40)) // maleUp('gpio') comes before maleUp('poe')
const names = JSON.parse(`["3V3","5V","GPIO2","5V_2","GPIO3","GND","GPIO4","GPIO14","GND_2","GPIO15","GPIO17","GPIO18","GPIO27","GND_3","GPIO22","GPIO23","3V3_2","GPIO24","GPIO10","GND_4","GPIO9","GPIO25","GPIO11","GPIO8","GND_5","GPIO7","ID_SD","ID_SC","GPIO5","GND_6","GPIO6","GPIO12","GPIO13","GND_7","GPIO19","GPIO16","GPIO26","GPIO20","GND_8","GPIO21"]`)
const zMid = [...gpio].reduce((s, p) => s + p.box[2], 0) / 40
const odd = sim.rebuildRow(P2, (p) => gpio.has(p) && p.box[2] > zMid, { row: 'J8A', names: names.filter((_, i) => i % 2 === 0), along: '+x', dir: '-y' })
const even = sim.rebuildRow(odd.parts, (p) => gpio.has(p) && p.box[2] < zMid, { row: 'J8B', names: names.filter((_, i) => i % 2 === 1), along: '+x', dir: '-y' })
P2 = [...even.parts, ...odd.row.parts, ...even.row.parts]
const emit = (name, id) => ({ name, at: sim.topOf(sim.byId(P2, id)), dir: '-y', part: id })
export default {
  name: archived.name, parts: P2,
  markers: [...odd.row.markers, ...even.row.markers, emit('EMIT_PWR', 'led-power'), emit('EMIT_ACT', 'led-act')],
}
