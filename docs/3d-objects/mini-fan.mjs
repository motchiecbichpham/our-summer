// #35 Mini fan (40 mm, 5 V): mint frame with screw holes, five tilted blue blades, hub sticker, back struts, red/black wires. Scale 3 units per mm.
import { socketKit } from './kit/socket.mjs'
const k = socketKit()
const { parts, box, cyl, rect, disc, label } = k
const C = -60
const bar = (id, x, y, w, h) => {
  const b = box(id, x, y, 0, w, h, 30, 'mint')
  return b
}
const top = bar('frame-top', 0, C - 53, 120, 14)
const bot = bar('frame-bottom', 0, C + 53, 120, 14)
bar('frame-left', -53, C, 14, 92)
bar('frame-right', 53, C, 14, 92)
for (const b of [top, bot]) for (const x of [2, 108]) { disc(b, 'front', x, 2, 10, 'ink', 1.2); disc(b, 'back', x, 2, 10, 'ink', 1.2) }
label(top, 'top', 0, 8, 120, 14, '40MM 5V', 6)
label(bot, 'bottom', 0, 8, 120, 14, 'AIRFLOW ->', 6, 'ink-2')
for (let i = 0; i < 5; i++) {
  const a = (i / 5) * 360 + 18
  const r = (a * Math.PI) / 180
  box('blade', Math.cos(r) * 27, C - Math.sin(r) * 27, 0, 36, 18, 3, 'blue', { rotate: [24, 0, a] })
}
cyl('hub', 0, C, 0, 40, 26, 'line-strong', 'z')
cyl('hub-sticker', 0, C, 13.5, 30, 1, 'sand', 'z')
for (const a of [90, 210, 330]) {
  const r = (a * Math.PI) / 180
  box('strut', Math.cos(r) * 33, C - Math.sin(r) * 33, -12, 28, 6, 6, 'mint', { rotate: [0, 0, a] })
}
for (const [x, c] of [[-6, 'red-ink'], [6, 'ink-2']]) {
  k.cyl('wire', x + 30, -4, -15 - 40, 6, 80, c, 'z')
  k.cyl('tip', x + 30, -4, -101, 3.5, 12, 'raised', 'z')
}
const archived = { name: 'Mini fan', parts }

// ---- Simulation backfill (2026-11): archived model in archive/mini-fan.mjs, sim facts in mini-fan.sim.json ----
import * as sim from './kit/sim.mjs'
// Group A: geometry unchanged (parts are the archived parts); markers only.
const tips = archived.parts.filter((p) => p.id === 'tip')
export default {
  name: archived.name, parts: archived.parts,
  markers: [{ name: 'PIN_FAN_PLUS', at: sim.cylEnd(tips[0], -1), dir: '-z' }, { name: 'PIN_FAN_MINUS', at: sim.cylEnd(tips[1], -1), dir: '-z' },
    { name: 'PIVOT_BLADES', at: sim.cylEnd(sim.byId(archived.parts, 'hub-sticker'), 1), dir: '+z', part: 'blade', range: [0, 360] }],
}
