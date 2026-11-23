// #21 Reed switch door sensor (MC-38): switch block with two wires, and the magnet block that sits on the door. Scale 4 units per mm.
import { socketKit } from './kit/socket.mjs'
const k = socketKit()
const { parts, box, rect, disc, label, wire } = k
const block = (id, z, d, text) => {
  const b = box(id, 0, -20, z, 108, 40, d, 'raised')
  label(b, 'top', 0, d / 2 - 8, 108, 16, text, 7)
  for (const face of ['left', 'right']) rect(b, face, 4, 8, d - 8, 1.5, 'line-strong', 0.8, false)
  rect(b, 'bottom', 20, 6, 68, d - 12, 'line-strong', 1)
  for (const s of [-1, 1]) {
    const tab = box(`${id}-tab`, s * 64, -3, z, 20, 6, d - 16, 'raised')
    disc(tab, 'top', 5, (d - 16) / 2 - 5, 10, 'ink', 1)
  }
  return b
}
const sw = block('switch', 30, 56, 'SENSOR')
rect(sw, 'back', 50, 10, 8, 20, 'rust', 1)
label(sw, 'bottom', 20, 18, 68, 14, 'MC-38', 7)
const mag = block('magnet', -46, 40, 'MAGNET')
rect(mag, 'front', 50, 10, 8, 20, 'rust', 1)
label(mag, 'bottom', 20, 12, 68, 14, 'N S', 7)
for (const [x, c] of [[-10, 'red-ink'], [10, 'ink-2']]) {
  k.cyl('wire', x, -12, 58 + 50, 8, 100, c, 'z')
  k.cyl('tip', x, -12, 158 + 6, 4, 12, 'raised', 'z')
}
const archived = { name: 'Reed switch', parts }

// ---- Simulation backfill (2026-11): archived model in archive/reed-switch.mjs, sim facts in reed-switch.sim.json ----
import * as sim from './kit/sim.mjs'
// Group A: geometry unchanged (parts are the archived parts); markers only.
const tips = archived.parts.filter((p) => p.id === 'tip')
const swP = sim.byId(archived.parts, 'switch')
export default {
  name: archived.name, parts: archived.parts,
  markers: [{ name: 'PIN_SW1', at: sim.cylEnd(tips[0], 1), dir: '+z' }, { name: 'PIN_SW2', at: sim.cylEnd(tips[1], 1), dir: '+z' },
    { name: 'SENSE', at: sim.onFace(swP, 'back', swP.box[3] / 2, swP.box[4] / 2), dir: '-z' }],
}
