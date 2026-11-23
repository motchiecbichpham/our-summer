// DHT11: small blue grille body (12 x 15.5 x 5.5 mm, no mounting tab), 4 legs plugged into a header socket. Scale 5 units per mm.
function builder() {
  const parts = []
  const box = (id, cx, cy, cz, w, h, d, color, extra = {}) => {
    const p = { id, box: [cx, cy, cz, w, h, d], color, decals: [], ...extra }
    parts.push(p)
    return p
  }
  const rect = (p, face, x, y, w, h, color, depth = 1.5, line = true) => p.decals.push({ face, rect: [x, y, w, h], color, depth, line })
  const disc = (p, face, x, y, dia, color, depth = 1.5, line = true) => p.decals.push({ face, disc: [x, y, dia], color, depth, line })
  const label = (p, face, x, y, w, h, text, size, color = 'ink', weight = 700) => p.decals.push({ face, label: [x, y, w, h], text, size, color, weight })
  return { parts, box, rect, disc, label }
}
const { parts, box, rect, disc, label } = builder()

// Header socket: 4 holes at 2.54 mm pitch.
const SW = 60
const base = box('socket', 0, -8, 0, SW, 16, 32, 'tread')
for (let i = 0; i < 4; i++) disc(base, 'top', SW / 2 - 19.05 + i * 12.7 - 3, 13, 6, 'ink', 1, false)
for (const [i, t] of ['+', 'D', 'NC', '-'].entries()) label(base, 'front', SW / 2 - 19.05 + i * 12.7 - 6, 3, 12, 10, t, 6, 'muted')
label(base, 'back', 0, 3, SW, 10, 'VCC DAT NC GND', 5, 'muted')
for (const face of ['left', 'right']) rect(base, face, 5, 6, 22, 3, 'ink-2', 1, false)
label(base, 'bottom', 0, 10, SW, 12, '4 PIN', 6, 'muted')
for (let i = 0; i < 4; i++) box('leg', -19.05 + i * 12.7, -29, 0, 3, 28, 3, 'gold')

// Blue body: 60 x 78 x 28, square-hole grille on the front.
const BW = 60, BH = 78, BD = 28
const body = box('body', 0, -42 - BH / 2 + 1, 0, BW, BH, BD, 'glass')
rect(body, 'front', 4, 4, BW - 8, BH - 8, 'glass', 1.5)
for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) rect(body, 'front', 8 + c * 11.5, 9 + r * 10.5, 7, 6, 'ink-2', 2)
for (const face of ['left', 'right']) for (let i = 0; i < 2; i++) rect(body, face, 8 + i * 8, 14, 4, 50, 'ink-2', 1)
rect(body, 'back', 8, 12, 44, 50, 'raised', 1.5)
label(body, 'back', 8, 18, 44, 16, 'DHT11', 10)
label(body, 'back', 8, 36, 44, 10, 'TEMP RH', 6, 'ink-2')
disc(body, 'back', 26, 50, 8, 'line-strong', 1)
rect(body, 'back', 0, BH - 6, BW, 2, 'line-strong', 1, false)
rect(body, 'top', 0, 0, BW, 2, 'line-strong', 1, false)
rect(body, 'top', 8, 10, 44, 8, 'ink-2', 1)
rect(body, 'bottom', 6, 5, 48, 18, 'line-strong', 1)

const archived = { name: 'DHT11', parts }

// ---- Simulation backfill (2026-11): archived model in git history (commit 79586ed), sim facts in dht11.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: Hub scale (archived scale 5 units/mm puts the legs at 12.7), socket tails as pins.
const K = sim.PITCH / 2.54 / 5
const { parts: P2 } = sim.scaleSpec(archived, K)
const t = sim.socketTails(P2, sim.resocket(P2), ['VCC', 'DATA', 'NC', 'GND'])
const bodyS = sim.byId(P2, 'body')
export default { name: archived.name, parts: [...P2, ...t.parts], markers: [...t.markers, { name: 'SENSE', at: sim.onFace(bodyS, 'front', bodyS.box[3] / 2, bodyS.box[4] / 2, 1.5), dir: '+z' }] }
