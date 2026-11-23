// #27 LED: red 5 mm LED, long leg (+) and short leg (-), in a header socket.
import { ledPart } from './kit/led.mjs'
const k = ledPart({ legs: [[-10, 56], [10, 48]], body: 'red-ink', tip: 'error', front: '+   -', back: 'ANODE CATHODE', bottom: 'LED 5MM' })
const archived = { name: 'LED', parts: k.parts }

// ---- Simulation backfill (2026-11): archived model in archive/led.mjs, sim facts in led.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: Hub scale (PITCH = 2.54 mm; archived scale 8 units/mm), legs snapped to the grid, socket tails as pins.
const K = sim.PITCH / 2.54 / 8
const { parts: P2 } = sim.scaleSpec(archived, K)
const t = sim.socketTails(P2, sim.resocket(P2), ['A', 'K'])
export default { name: archived.name, parts: [...P2, ...t.parts], markers: [...t.markers, { name: 'EMIT', at: sim.topOf(sim.byId(P2, 'dome-2')), dir: '-y', part: 'body' }] }
