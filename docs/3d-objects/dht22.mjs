// #6 DHT22 (AM2302): white grille body with a mounting tab, 4 legs plugged into a header socket. Scale 5 units per mm.
import { builder } from './kit/helpers.mjs'
const { parts, box, rect, disc, label } = builder()

const base = box('socket', 0, -8, 0, 80, 16, 40, 'tread')
for (let i = 0; i < 4; i++) disc(base, 'top', 40 - 19.05 + i * 12.7 - 3, 17, 6, 'ink', 1, false)
for (const [i, t] of ['+', 'D', 'NC', '-'].entries()) label(base, 'front', 40 - 19.05 + i * 12.7 - 6, 3, 12, 10, t, 6, 'muted')
label(base, 'back', 0, 3, 80, 10, 'VCC DATA NC GND', 5, 'muted')
for (const face of ['left', 'right']) rect(base, face, 6, 6, 28, 3, 'ink-2', 1, false)
label(base, 'bottom', 0, 14, 80, 12, '4 PIN', 6, 'muted')
for (let i = 0; i < 4; i++) box('leg', -19.05 + i * 12.7, -31, 0, 3, 32, 3, 'gold')

const body = box('body', 0, -96, 0, 75, 100, 38, 'raised')
for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) rect(body, 'front', 6 + c * 13.5, 8 + r * 12.5, 9, 7, 'ink-2', 1)
for (const face of ['left', 'right']) for (let i = 0; i < 3; i++) rect(body, face, 8 + i * 9, 15, 4, 70, 'ink-2', 1)
rect(body, 'back', 10, 14, 55, 62, 'amber', 1.5)
label(body, 'back', 10, 22, 55, 16, 'DHT22', 10)
label(body, 'back', 10, 40, 55, 12, 'AM2302', 6, 'ink-2')
label(body, 'back', 10, 54, 55, 12, 'TEMP RH', 6, 'ink-2')
rect(body, 'back', 0, 92, 75, 2, 'line-strong', 1, false)
rect(body, 'bottom', 8, 8, 59, 22, 'line-strong', 1)
rect(body, 'top', 0, 0, 75, 2, 'line-strong', 1, false)
const tab = box('tab', 0, -158.5, -12, 75, 25, 14, 'raised')
disc(tab, 'front', 30.5, 5.5, 14, 'ink', 1.2)
disc(tab, 'back', 30.5, 5.5, 14, 'ink', 1.2)
rect(tab, 'top', 6, 5, 63, 4, 'line-strong', 1, false)

const archived = { name: 'DHT22', parts }

// ---- Simulation backfill (2026-11): archived model in archive/dht22.mjs, sim facts in dht22.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: Hub scale (archived scale 5 units/mm puts the legs at 12.7), socket tails as pins.
const K = sim.PITCH / 2.54 / 5
const { parts: P2 } = sim.scaleSpec(archived, K)
const t = sim.socketTails(P2, sim.resocket(P2), ['VCC', 'DATA', 'NC', 'GND'])
const bodyS = sim.byId(P2, 'body')
export default { name: archived.name, parts: [...P2, ...t.parts], markers: [...t.markers, { name: 'SENSE', at: sim.onFace(bodyS, 'front', bodyS.box[3] / 2, bodyS.box[4] / 2, 1.5), dir: '+z' }] }
