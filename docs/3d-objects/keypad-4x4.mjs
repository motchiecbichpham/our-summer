// #26 4x4 membrane keypad: 16 keys (digits, A-D, * and #), flat ribbon tail with an 8-pin connector. Scale 3 units per mm.
import { builder } from './kit/helpers.mjs'
const { parts, box, rect, disc, label } = builder()
const W = 207, D = 228
const pad = box('pad', 0, -4, 0, W, 8, D, 'sand')
const keys = ['1', '2', '3', 'A', '4', '5', '6', 'B', '7', '8', '9', 'C', '*', '0', '#', 'D']
keys.forEach((t, i) => {
  const c = i % 4, r = Math.floor(i / 4)
  const color = c === 3 ? 'amber' : t === '*' || t === '#' ? 'blue' : 'raised'
  const key = box('key', -75 + c * 50, -8 - 3, -60 + r * 50, 40, 6, 40, color)
  label(key, 'top', 0, 8, 40, 24, t, 14)
})
rect(pad, 'top', 6, 6, W - 12, 2, 'line-strong', 1, false)
label(pad, 'top', 0, D - 18, W, 12, 'KEYPAD 4X4', 6, 'ink-2')
label(pad, 'bottom', 0, D / 2 - 10, W, 14, 'ADHESIVE BACK', 7, 'ink-2')
rect(pad, 'bottom', 20, 20, W - 40, D - 40, 'raised', 1)
const tail = box('ribbon', 0, -2, -D / 2 - 45, 60, 4, 90, 'ink-2')
for (let i = 0; i < 8; i++) rect(tail, 'top', 4 + i * 7, 2, 3, 86, 'line-strong', 1, false)
const plug = box('connector', 0, -7, -D / 2 - 100, 66, 14, 20, 'tread')
for (let i = 0; i < 8; i++) disc(plug, 'back', 3 + i * 7.6, 4, 5, 'ink', 1, false)
label(plug, 'top', 0, 4, 66, 12, 'R1-R4 C1-C4', 5, 'muted')
const archived = { name: '4x4 keypad', parts }

// ---- Simulation backfill (2026-11): archived model in archive/keypad-4x4.mjs, sim facts in keypad-4x4.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: connector pitch 7.6 → Hub PITCH (uniform scale x1.32). Fixes: the ribbon left from the top edge (by the 1 2 3 A row);
// on the real keypad it leaves from the bottom edge, so tail and connector move to +z and the holes face out of it.
// The 16 keys get unique ids so each can be pressed.
const K = sim.PITCH / 7.6
const { parts: P2 } = sim.scaleSpec(archived, K)
for (const id of ['ribbon', 'connector']) { const p = sim.byId(P2, id); p.box[2] = -p.box[2] }
const conn = sim.byId(P2, 'connector')
for (const d of conn.decals) if (d.face === 'back') d.face = 'front'
const nm = (t) => (t === '*' ? 'STAR' : t === '#' ? 'HASH' : t)
sim.renameIds(P2, 'key', keys.map((t) => `key-${nm(t).toLowerCase()}`))
const hole0 = conn.decals.find((d) => d.disc && d.face === 'front').disc
export default {
  name: archived.name, parts: P2,
  markers: [...sim.socketRow({ row: 'J1', names: ['R1', 'R2', 'R3', 'R4', 'C1', 'C2', 'C3', 'C4'], start: sim.onFace(conn, 'front', hole0[0] + hole0[2] / 2, hole0[1] + hole0[2] / 2), dir: '+z' }),
    ...keys.map((t) => ({ name: `PRESS_${nm(t)}`, at: sim.topOf(sim.byId(P2, `key-${nm(t).toLowerCase()}`)), dir: '-y', part: `key-${nm(t).toLowerCase()}`, travel: 1.5 }))],
}
