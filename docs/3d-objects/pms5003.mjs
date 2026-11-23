// #15 PMS5003 fine dust sensor: steel box with an air inlet grille and a fan outlet, 8-pin ribbon to a small adapter. Scale 3 units per mm.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label, screws } = builder()
const W = 150, H = 63, D = 114
const body = box('body', 0, -H / 2, 0, W, H, D, 'raised')
for (let i = 0; i < 6; i++) rect(body, 'front', 12, 10 + i * 8, 46, 4, 'ink-2', 1)
label(body, 'front', 12, H - 12, 46, 10, 'AIR IN', 5, 'muted')
disc(body, 'front', 82, 6, 52, 'line-strong', 1.5)
disc(body, 'front', 86, 10, 44, 'ink-2', 1.5)
disc(body, 'front', 100, 24, 16, 'muted', 2)
label(body, 'front', 70, H - 12, 76, 10, 'AIR OUT', 5, 'muted')
rect(body, 'top', 18, 14, W - 36, D - 28, 'sand', 1.5)
label(body, 'top', 18, 26, W - 36, 18, 'PMS5003', 10)
label(body, 'top', 18, 46, W - 36, 12, 'PM1.0 PM2.5 PM10', 6, 'ink-2')
label(body, 'top', 18, 62, W - 36, 12, 'LASER DUST', 6, 'ink-2')
screws(body, 'top', W, D, 5, 6)
for (const face of ['left', 'right']) {
  rect(body, face, 0, 12, D, 1.5, 'line-strong', 0.8, false)
  for (let i = 0; i < 4; i++) rect(body, face, 30 + i * 14, 24, 6, 26, 'ink-2', 1, false)
}
rect(body, 'back', 0, 12, W, 1.5, 'line-strong', 0.8, false)
rect(body, 'back', 50, 34, 40, 14, 'tread', 3)
label(body, 'back', 50, 20, 40, 10, '8 PIN', 5, 'muted')
screws(body, 'bottom', W, D, 6, 8)
label(body, 'bottom', 0, D / 2 - 8, W, 16, 'PM2.5 SENSOR', 8, 'ink-2')
box('ribbon', -30, -2, -D / 2 - 40, 28, 4, 74, 'ink-2')
const plug = box('adapter', -30, -7, -D / 2 - 92, 54, 14, 32, 'green')
for (let i = 0; i < 6; i++) disc(plug, 'top', 4 + i * 8, 12, 5, 'gold', 1, false)
label(plug, 'back', 0, 2, 54, 10, 'ADAPTER', 5, 'ink-2')
const archived = { name: 'PM2.5 (PMS5003)', parts }

// ---- Simulation backfill (2026-11): archived model in archive/pms5003.mjs, sim facts in pms5003.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: the adapter holes were 8 apart; scaled x1.25 so they sit at Hub PITCH. Markers at the 6 holes.
const K = sim.PITCH / 8
const { parts: P2 } = sim.scaleSpec(archived, K)
const ad = sim.byId(P2, 'adapter'), bodyS = sim.byId(P2, 'body')
export default {
  name: archived.name, parts: P2,
  markers: [...sim.socketRow({ row: 'J1', names: ['VCC', 'GND', 'SET', 'RX', 'TX', 'RESET'], start: sim.onFace(ad, 'top', 6.5 * K, 14.5 * K) }),
    { name: 'SENSE', at: sim.onFace(bodyS, 'front', 35 * K, 32 * K, 1), dir: '+z' }],
}
