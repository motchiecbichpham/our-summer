// #12 HC-SR04 ultrasonic distance sensor: upright blue board, two silver transducers (T sends, R listens), 4 pins down. Scale 4 units per mm.
import { boardKit } from './kit/board.mjs'
const k = boardKit(4)
const { parts, box, cyl, rect, disc, label, chip, P } = k
const W = 180, H = 80, T = 6, bottom = -34
const board = box('board', 0, bottom - H / 2, 0, W, H, T, 'blue')
const sp = box('header', 0, bottom + 5, 0, 4 * P, 10, 10, 'tread')
for (let i = 0; i < 4; i++) box('pin', -1.5 * P + i * P, bottom + 10 + 12 - 1, 0, 3.5, 24, 3.5, 'gold')
for (const [i, t] of ['VCC', 'TRIG', 'ECHO', 'GND'].entries()) label(board, 'front', W / 2 - 2 * P + i * P, H - 14, P, 10, t, 5, 'ink-2')
for (const [x, t] of [[-52, 'T'], [52, 'R']]) {
  cyl('can', x, bottom - 44, T / 2 + 22, 64, 44, 'raised', 'z')
  cyl('rim', x, bottom - 44, T / 2 + 44.5, 56, 1.5, 'line-strong', 'z')
  cyl('mesh', x, bottom - 44, T / 2 + 45.5, 48, 1.5, 'muted', 'z')
  label(board, 'front', W / 2 + x - 8, 2, 16, 10, t, 7)
}
const xtal = box('crystal', 0, bottom - 52, T / 2 + 5, 22, 10, 10, 'raised')
rect(xtal, 'front', 3, 3, 16, 4, 'line-strong', 1, false)
for (const [x, w] of [[-55, 30], [0, 26], [55, 30]]) rect(board, 'back', W / 2 + x - w / 2, 20, w, 22, 'ink-2', 2)
label(board, 'back', 0, 50, W, 14, 'HC-SR04', 9)
label(board, 'back', 0, 63, W, 10, 'ULTRASONIC 2-400 CM', 5, 'ink-2')
for (const [x, y] of [[4, 4], [W - 12, 4], [4, H - 12], [W - 12, H - 12]]) disc(board, 'back', x, y, 8, 'gold', 1)
rect(board, 'top', 6, 1, W - 12, 4, 'gold', 0.6, false)
for (const face of ['left', 'right']) rect(board, face, 1, 10, 4, H - 20, 'gold', 0.6, false)
const archived = { name: 'HC-SR04', parts }

// ---- Simulation backfill (2026-11): archived model in archive/hc-sr04.mjs, sim facts in hc-sr04.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: pin pitch 10.16 → Hub PITCH (uniform scale from 4 units/mm); the two transducer cans get their own ids.
const K = sim.PITCH / P
let { parts: P2 } = sim.scaleSpec(archived, K)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin', { row: 'J1', names: ['VCC', 'TRIG', 'ECHO', 'GND'], along: '+x', dir: '+y' })
P2 = [...j1.parts, ...j1.row.parts]
sim.renameIds(P2, 'can', ['can-t', 'can-r'])
const [, meshR] = P2.filter((p) => p.id === 'mesh')
const meshT = P2.filter((p) => p.id === 'mesh')[0]
export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers, { name: 'EMIT_T', at: sim.cylEnd(meshT, 1), dir: '+z', part: 'can-t' }, { name: 'SENSE_R', at: sim.cylEnd(meshR, 1), dir: '+z' }],
}
