// #37 LCD 16x2 with I2C backpack: green board on brass standoffs, character screen showing two lines, black backpack with contrast trimmer underneath. Scale 3 units per mm.
import { boardKit } from './kit/board.mjs'
const k = boardKit(3)
const { parts, box, cyl, rect, disc, label, pcb, chip, solderRow } = k
const W = 240, D = 108, top = -29
for (const [x, z] of [[-112, -46], [112, -46], [-112, 46], [112, 46]]) cyl('standoff', x, -12, z, 12, 24, 'gold')
const b = pcb('board', 0, top, 0, W, D, 'green')
for (const [x, y] of [[2, 2], [W - 14, 2], [2, D - 14], [W - 14, D - 14]]) disc(b, 'top', x, y, 12, 'gold', 1)
solderRow(b, 'top', 22, 3, 16)
const frame = box('frame', 0, top - 10.5, 6, 213, 21, 78, 'tread')
rect(frame, 'top', 10, 10, 193, 58, 'green-3', 1.5)
label(frame, 'top', 10, 20, 193, 18, 'HELLO, HUMAN!', 11)
label(frame, 'top', 10, 40, 193, 18, 'TEMP 28C RH 70%', 11)
for (const face of ['front', 'back', 'left', 'right']) rect(frame, face, 0, 4, face === 'front' || face === 'back' ? 213 : 78, 1.5, 'ink-2', 0.8, false)
const bp = pcb('backpack', 20, -24 + 0, -14, 123, 57, 'ink-2', 5)
rect(bp, 'bottom', 30, 18, 40, 22, 'tread', 2)
label(bp, 'bottom', 26, 42, 50, 10, 'PCF8574', 5, 'muted')
label(bp, 'bottom', 80, 6, 40, 10, 'I2C', 7, 'raised')
const pot = box('contrast', 70, -14, -20, 26, 10, 26, 'blue')
disc(pot, 'bottom', 5, 5, 16, 'raised', 3)
const sp = box('i2c-header', -47, -16.5, -14, 8, 5, 40, 'tread')
for (let i = 0; i < 4; i++) box('pin', -60, -16.5, -14 - 15 + i * 10, 18, 2.6, 2.6, 'gold')
label(b, 'bottom', 150, 20, 80, 14, 'LCD1602', 8)
label(b, 'bottom', 150, 36, 80, 10, 'GND VCC SDA SCL', 4, 'ink-2')
const archived = { name: 'LCD 16x2 (I2C)', parts }

// ---- Simulation backfill (2026-11): archived model in archive/lcd-1602.mjs, sim facts in lcd-1602.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B (minimal): the header already sits at PITCH, so no rescale. The contrast knob was a decal and becomes a part;
// the I2C pins are rebuilt with headerRow at the same place.
let P2 = archived.parts
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin', { row: 'J1', names: ['GND', 'VCC', 'SDA', 'SCL'], along: '+z', dir: '-x' })
P2 = [...j1.parts, ...j1.row.parts]
const knob = sim.discToPart(P2, sim.byId(P2, 'contrast'), (d) => d.disc, 'contrast-knob')
export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers,
    { name: 'SCREEN', at: sim.onFace(frame, 'top', 106.5, 39), dir: '-y', part: 'frame', size: [193, 58] },
    { name: 'KNOB', at: sim.cylEnd(knob, 1), dir: '+y', part: 'contrast-knob', range: [0, 270] }],
}
