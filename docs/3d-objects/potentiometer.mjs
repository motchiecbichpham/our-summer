// #25 Potentiometer (B10K): metal can standing on 3 legs, brass bushing, rust knob with a pointer. Scale 4 units per mm.
import { socketKit } from './kit/socket.mjs'
const k = socketKit()
const { parts, box, cyl, rect, label, socket, leg } = k
socket({ w: 90, d: 50, holes: [[-20, -6], [0, -6], [20, -6]], front: '1 W 3', back: 'GND OUT VCC', bottom: '3 PIN' })
for (const x of [-20, 0, 20]) leg(x, -6, -13, -32, 4)
cyl('can', 0, -64, 0, 64, 24, 'raised', 'z')
const back = box('back-plate', 0, -64, -13, 50, 50, 2, 'line-strong')
label(back, 'back', 0, 14, 50, 12, 'B10K', 7)
label(back, 'back', 0, 26, 50, 10, 'LINEAR', 5, 'ink-2')
cyl('bushing', 0, -64, 12 + 8, 28, 16, 'gold', 'z')
cyl('shaft', 0, -64, 28 + 8, 18, 16, 'raised', 'z')
cyl('knob', 0, -64, 44 + 16, 48, 32, 'rust', 'z')
cyl('knob-cap', 0, -64, 76 + 1, 40, 2, 'red-ink', 'z')
box('pointer', 0, -80, 78.5, 4, 14, 2, 'raised')
const archived = { name: 'Potentiometer', parts }

// ---- Simulation backfill (2026-11): archived model in archive/potentiometer.mjs, sim facts in potentiometer.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: Hub scale (archived scale 4 units/mm), legs snapped to the grid (2 holes apart), socket tails as pins.
const K = sim.PITCH / 2.54 / 4
const { parts: P2 } = sim.scaleSpec(archived, K)
const legs = sim.resocket(P2).sort((a, b) => a[0] - b[0])
const sock = sim.byId(P2, 'socket')
const t = sim.gridPins({ names: ['P1', 'W', 'P3'], at: legs, y: sock.box[1] + sock.box[4] / 2 })
export default { name: archived.name, parts: [...P2, ...t.parts], markers: [...t.markers, { name: 'KNOB', at: sim.cylEnd(sim.byId(P2, 'knob-cap'), 1), dir: '+z', part: 'knob', range: [0, 300] }] }
