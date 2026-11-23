// #30 Small speaker (40 mm, 8 ohm): grey frame, dark paper cone and dust cap, magnet underneath, red/black wires. Scale 3 units per mm.
import { socketKit } from './kit/socket.mjs'
const k = socketKit()
const { parts, box, cyl, label } = k
cyl('magnet', 0, -15, 0, 70, 30, 'raised')
const tag = box('tag', 0, -15, 36, 34, 16, 2, 'sand')
label(tag, 'front', 0, 3, 34, 10, '8R 0.5W', 5)
cyl('basket', 0, -30 - 6, 0, 96, 12, 'line-strong')
cyl('frame', 0, -42 - 4, 0, 120, 8, 'raised')
cyl('surround', 0, -50 - 1, 0, 108, 2, 'muted')
cyl('cone', 0, -52 - 1, 0, 96, 2, 'ink-2')
cyl('cone-2', 0, -54 - 1, 0, 64, 2, 'ink-2')
cyl('dust-cap', 0, -56 - 4, 0, 36, 8, 'tread')
for (const [z, c] of [[-8, 'red-ink'], [8, 'ink-2']]) {
  box('lug', 62, -40, z, 10, 6, 6, 'gold')
  k.wire('wire', 66, 146, -40, z, 6, c)
  k.cyl('tip', 152, -40, z, 3.5, 12, 'raised', 'x')
}
const archived = { name: 'Small speaker', parts }

// ---- Simulation backfill (2026-11): archived model in archive/speaker.mjs, sim facts in speaker.sim.json ----
import * as sim from './kit/sim.mjs'
// Group A: geometry unchanged (parts are the archived parts); markers only.
const tips = archived.parts.filter((p) => p.id === 'tip')
export default {
  name: archived.name, parts: archived.parts,
  markers: [{ name: 'PIN_SPK_PLUS', at: sim.cylEnd(tips[0], 1), dir: '+x' }, { name: 'PIN_SPK_MINUS', at: sim.cylEnd(tips[1], 1), dir: '+x' },
    { name: 'EMIT', at: sim.topOf(sim.byId(archived.parts, 'dust-cap')), dir: '-y', part: 'cone' }],
}
