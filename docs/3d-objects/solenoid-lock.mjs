// #36 Solenoid lock (12 V cabinet lock): steel body on a mounting flange, slanted brass latch, red/black wires. Scale 3 units per mm.
import { socketKit } from './kit/socket.mjs'
const k = socketKit()
const { parts, box, rect, disc, label } = k
const body = box('body', 0, -40, 0, 160, 80, 110, 'raised')
rect(body, 'top', 20, 20, 120, 70, 'sand', 1.5)
label(body, 'top', 20, 34, 120, 16, 'LOCK DC 12V', 8)
label(body, 'top', 20, 54, 120, 12, 'POWER = OPEN', 6, 'ink-2')
for (const face of ['front', 'back']) {
  rect(body, face, 0, 10, 160, 1.5, 'line-strong', 0.8, false)
  for (let i = 0; i < 4; i++) rect(body, face, 30 + i * 26, 30, 14, 30, 'line-strong', 1, false)
}
const flange = box('flange', -83, -40, 0, 6, 80, 150, 'line-strong')
for (const y of [10, 60]) for (const x of [8, 132]) disc(flange, 'left', x, y, 10, 'ink', 1.2)
const bolt = box('latch', 102, -40, 10, 44, 40, 50, 'gold')
rect(bolt, 'top', 4, 4, 36, 4, 'amber', 1, false)
rect(bolt, 'front', 22, 0, 22, 40, 'amber', 1.5)
label(bolt, 'right', 0, 14, 50, 12, 'SLANT', 5)
label(body, 'bottom', 0, 40, 160, 16, 'SOLENOID', 8, 'ink-2')
for (const [z, c] of [[-60, 'red-ink'], [-74, 'ink-2']]) {
  k.cyl('wire', -40, -30, z - 20, 7, 50, c, 'z')
  k.cyl('tip', -40, -30, z - 51, 3.5, 12, 'raised', 'z')
}
const archived = { name: 'Solenoid lock', parts }

// ---- Simulation backfill (2026-11): archived model in archive/solenoid-lock.mjs, sim facts in solenoid-lock.sim.json ----
import * as sim from './kit/sim.mjs'
// Group A: geometry unchanged (parts are the archived parts); markers only.
const tips = archived.parts.filter((p) => p.id === 'tip')
const latch = sim.byId(archived.parts, 'latch')
export default {
  name: archived.name, parts: archived.parts,
  markers: [{ name: 'PIN_SOL_PLUS', at: sim.cylEnd(tips[0], -1), dir: '-z' }, { name: 'PIN_SOL_MINUS', at: sim.cylEnd(tips[1], -1), dir: '-z' },
    { name: 'PRESS_LATCH', at: sim.onFace(latch, 'right', latch.box[5] / 2, latch.box[4] / 2), dir: '+x', part: 'latch', travel: 18 }],
}
