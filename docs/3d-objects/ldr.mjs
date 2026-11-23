// #9 Light-dependent resistor (GL5528): ceramic disc with the orange light track, 2 legs in a header socket. Scale 8 units per mm.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label } = builder()

const base = box('socket', 0, -8, 0, 80, 16, 40, 'tread')
for (const x of [26.5 - 3, 53.5 - 3]) disc(base, 'top', x, 17, 6, 'ink', 1, false)
label(base, 'front', 0, 3, 80, 10, 'GL5528', 6, 'muted')
label(base, 'back', 0, 3, 80, 10, 'LDR 5MM', 6, 'muted')
for (const face of ['left', 'right']) rect(base, face, 6, 6, 28, 3, 'ink-2', 1, false)
label(base, 'bottom', 0, 14, 80, 12, '2 PIN', 6, 'muted')
for (const x of [-13.5, 13.5]) box('leg', x, -56, 0, 4, 82, 4, 'gold')

cyl('head', 0, -114, 0, 40, 16, 'raised', 'z')
cyl('face', 0, -114, 8.5, 34, 1, 'sand', 'z')
cyl('back', 0, -114, -8.5, 34, 1, 'line-strong', 'z')
for (let i = 0; i < 5; i++) box('track', 0, -124 + i * 5, 9.5, 22, 2.5, 1, 'rust').line = false
for (let i = 0; i < 4; i++) box('track-turn', i % 2 ? -11 : 11, -121.5 + i * 5, 9.5, 2.5, 7.5, 1, 'rust').line = false
for (const x of [-15, 15]) box('electrode', x, -114, 9.5, 3, 24, 1, 'gold').line = false

const archived = { name: 'Light-dependent resistor', parts }

// ---- Simulation backfill (2026-11): archived model in archive/ldr.mjs, sim facts in ldr.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: Hub scale (archived scale 8 units/mm), legs snapped to adjacent holes, socket tails as pins.
const K = sim.PITCH / 2.54 / 8
const { parts: P2 } = sim.scaleSpec(archived, K)
const t = sim.socketTails(P2, sim.resocket(P2), ['L1', 'L2'])
export default { name: archived.name, parts: [...P2, ...t.parts], markers: [...t.markers, { name: 'SENSE', at: sim.cylEnd(sim.byId(P2, 'face'), 1), dir: '+z' }] }
