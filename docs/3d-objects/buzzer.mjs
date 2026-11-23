// #29 Active buzzer: black 12 mm can with a white seal sticker and a sound hole, 2 legs (+ is longer). Scale 6 units per mm.
import { socketKit } from './kit/socket.mjs'
const k = socketKit()
const { parts, cyl, socket, leg } = k
socket({ w: 100, d: 40, holes: [[-23, 0], [23, 0]], front: '+         -', back: 'BEEP 5V', bottom: 'BUZZER' })
leg(-23, 0, -13, -32, 4)
leg(23, 0, -13, -28, 4)
cyl('can', 0, -28 - 27, 0, 72, 54, 'tread')
cyl('sticker', 0, -82 - 0.75, 0, 60, 1.5, 'raised')
cyl('hole-ring', 0, -84 - 1, 0, 18, 2, 'line-strong')
cyl('hole', 0, -86 - 0.5, 0, 10, 1, 'ink')
const archived = { name: 'Buzzer', parts }

// ---- Simulation backfill (2026-11): archived model in archive/buzzer.mjs, sim facts in buzzer.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: Hub scale (archived scale 6 units/mm), legs snapped to the grid (3 holes apart), socket tails as pins.
const K = sim.PITCH / 2.54 / 6
const { parts: P2 } = sim.scaleSpec(archived, K)
const legs = sim.resocket(P2).sort((a, b) => a[0] - b[0])
const sock = sim.byId(P2, 'socket')
const t = sim.gridPins({ names: ['POS', 'NEG'], at: legs, y: sock.box[1] + sock.box[4] / 2 })
export default { name: archived.name, parts: [...P2, ...t.parts], markers: [...t.markers, { name: 'EMIT', at: sim.topOf(sim.byId(P2, 'hole')), dir: '-y', part: 'can' }] }
