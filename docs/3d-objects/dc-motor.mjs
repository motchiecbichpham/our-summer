// #32 DC gear motor (yellow TT motor): amber gearbox, silver motor can with wires, white double-D output shaft on both sides. Scale 3 units per mm.
import { socketKit } from './kit/socket.mjs'
const k = socketKit()
const { parts, box, cyl, rect, disc, label } = k
const gb = box('gearbox', -40, -33, 0, 135, 66, 56, 'amber')
for (const face of ['front', 'back']) {
  disc(gb, face, 14, 22, 12, 'ink', 1.2)
  disc(gb, face, 100, 40, 12, 'ink', 1.2)
  rect(gb, face, 0, 8, 135, 1.5, 'gold', 0.8, false)
  rect(gb, face, 0, 58, 135, 1.5, 'gold', 0.8, false)
}
label(gb, 'top', 0, 14, 135, 14, 'TT MOTOR', 8)
label(gb, 'top', 0, 30, 135, 12, '1:48  3-6V', 6, 'ink-2')
for (const [x, y] of [[10, 10], [115, 10], [10, 36], [115, 36]]) disc(gb, 'bottom', x, y, 8, 'line-strong', 1)
rect(gb, 'left', 10, 10, 36, 46, 'gold', 1)
for (const s of [-1, 1]) {
  cyl('shaft', -80, -33, s * (28 + 12), 18, 24, 'raised', 'z')
  box('shaft-flat', -80, -33, s * (28 + 12), 6, 18, 24, 'raised')
}
cyl('can', 64, -33, 0, 60, 74, 'raised', 'x')
cyl('can-band', 64, -33, 0, 62, 6, 'line-strong', 'x')
cyl('end-cap', 104, -33, 0, 40, 6, 'line-strong', 'x')
for (const [z, c] of [[-10, 'red-ink'], [10, 'ink-2']]) {
  box('lug', 110, -33, z, 6, 10, 4, 'gold')
  k.wire('wire', 113, 183, -33, z, 6, c)
  k.cyl('tip', 189, -33, z, 3.5, 12, 'raised', 'x')
}
const archived = { name: 'DC motor', parts }

// ---- Simulation backfill (2026-11): archived model in archive/dc-motor.mjs, sim facts in dc-motor.sim.json ----
import * as sim from './kit/sim.mjs'
// Group A: geometry unchanged (parts are the archived parts); markers only.
const tips = archived.parts.filter((p) => p.id === 'tip')
const shaftR = archived.parts.filter((p) => p.id === 'shaft')[1]
export default {
  name: archived.name, parts: archived.parts,
  markers: [{ name: 'PIN_M_PLUS', at: sim.cylEnd(tips[0], 1), dir: '+x' }, { name: 'PIN_M_MINUS', at: sim.cylEnd(tips[1], 1), dir: '+x' },
    { name: 'PIVOT_SHAFT', at: sim.cylEnd(shaftR, 1), dir: '+z', part: 'shaft', range: [0, 360] }],
}
