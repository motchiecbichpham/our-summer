// #46 Mini solar panel (6 V 1 W): grey frame tilted on a stand, 4 x 2 blue cells with silver busbars, junction box behind. Scale 2 units per mm.
import { builder } from './kit/helpers.mjs'
const { parts, box, rect, label } = builder()
const W = 220, D = 140, T = 8
const panel = box('panel', 0, -28, 0, W, T, D, 'line-strong', { rotate: [20, 0, 0] })
for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
  const x = 8 + c * 51, y = 8 + r * 62
  rect(panel, 'top', x, y, 49, 60, 'glass', 1.5)
  for (let i = 0; i < 3; i++) rect(panel, 'top', x + 2, y + 14 + i * 16, 45, 1.5, 'raised', 1.6, false)
  rect(panel, 'top', x + 24, y + 2, 1.5, 56, 'raised', 1.6, false)
}
rect(panel, 'bottom', 60, 40, 100, 60, 'sand', 1.5)
label(panel, 'bottom', 60, 52, 100, 16, '6V 1W', 9)
label(panel, 'bottom', 60, 70, 100, 12, 'SOLAR MODULE', 6, 'ink-2')
rect(panel, 'bottom', 96, 104, 28, 18, 'tread', 8)
const stand = box('stand', 0, -22.5, -60, 160, 45, 10, 'raised')
label(stand, 'back', 0, 16, 160, 14, 'STAND', 7, 'ink-2')
box('stand-foot', 0, -3, -60, 160, 6, 40, 'raised')
const archived = { name: 'Mini solar panel', parts }

// ---- Simulation backfill (2026-11): archived model in archive/solar-panel.mjs, sim facts in solar-panel.sim.json ----
import * as sim from './kit/sim.mjs'
// Group A: geometry unchanged (parts are the archived parts); markers only. The + / - pads sit on the junction box (an 8-deep decal on the tilted panel's bottom face).
const pn = sim.byId(archived.parts, 'panel')
const [, , , PW, PT, PD] = pn.box
const jb = (u, v) => sim.rotatedPoint(pn, [u - PW / 2, PT / 2 + 8, PD / 2 - v])
const down = sim.rotatedDir(pn, [0, 1, 0]), up = sim.rotatedDir(pn, [0, -1, 0])
export default {
  name: archived.name, parts: archived.parts,
  markers: [{ name: 'PIN_PV_PLUS', at: jb(103, 113), dir: down }, { name: 'PIN_PV_MINUS', at: jb(117, 113), dir: down },
    { name: 'SENSE', at: sim.rotatedPoint(pn, [0, -PT / 2, 0]), dir: up }],
}
