// #44 AA battery holder (4 x AA = 6 V): blue tray, four batteries in alternating directions, slide switch, red/black wires. Scale 3 units per mm.
import { socketKit } from './kit/socket.mjs'
const k = socketKit()
const { parts, box, cyl, rect, label } = k
const W = 186, D = 174
const base = box('base', 0, -10, 0, W, 20, D, 'blue')
label(base, 'bottom', 0, D / 2 - 18, W, 18, '4 X AA  6V', 10)
rect(base, 'bottom', 30, 30, W - 60, 6, 'line-strong', 1, false)
for (const [z, w, d] of [[D / 2 - 3, W, 6], [-D / 2 + 3, W, 6]]) box('wall', 0, -20 - 12.5, z, w, 25, d, 'blue')
for (const s of [-1, 1]) box('wall', s * (W / 2 - 3), -20 - 12.5, 0, 6, 25, D - 12, 'blue')
for (const x of [-46, 0, 46]) box('divider', x, -20 - 5, 0, 4, 10, D - 12, 'blue')
;[-69, -23, 23, 69].forEach((x, i) => {
  const s = i % 2 ? -1 : 1
  cyl('battery', x, -20 - 21, 0, 42, 140, 'rust', 'z')
  cyl('battery-band', x, -41, s * 50, 43, 18, 'amber', 'z')
  cyl('cap', x, -41, s * 72.5, 16, 5, 'raised', 'z')
  cyl('minus', x, -41, -s * 70.5, 30, 1, 'line-strong', 'z')
  box('spring', x, -41, -s * 77, 20, 20, 6, 'raised')
  box('contact', x, -41, s * 77.5, 16, 16, 3, 'gold')
})
const sw = box('switch', 40, -26, D / 2 + 3, 30, 12, 4, 'tread')
rect(sw, 'front', 4, 3, 10, 6, 'raised', 3)
label(base, 'front', 100, 4, 60, 12, 'ON OFF', 6, 'ink-2')
for (const [x, c] of [[-60, 'red-ink'], [-48, 'ink-2']]) {
  k.cyl('wire', x, -26, D / 2 + 50, 7, 88, c, 'z')
  k.cyl('tip', x, -26, D / 2 + 100, 3.5, 12, 'raised', 'z')
}
const archived = { name: 'AA battery holder', parts }

// ---- Simulation backfill (2026-11): archived model in archive/aa-battery-holder.mjs, sim facts in aa-battery-holder.sim.json ----
import * as sim from './kit/sim.mjs'
// Group A: geometry unchanged (parts are the archived parts); markers only.
const tips = archived.parts.filter((p) => p.id === 'tip')
const swP = sim.byId(archived.parts, 'switch')
export default {
  name: archived.name, parts: archived.parts,
  markers: [{ name: 'PIN_BAT_PLUS', at: sim.cylEnd(tips[0], 1), dir: '+z' }, { name: 'PIN_BAT_MINUS', at: sim.cylEnd(tips[1], 1), dir: '+z' },
    { name: 'PRESS_SWITCH', at: sim.onFace(swP, 'front', swP.box[3] / 2, swP.box[4] / 2), dir: '+z', part: 'switch', travel: 3 }],
}
