// #24 Push button: 12 mm tactile switch with a round cap, 4 legs in a header socket. Scale 6 units per mm.
import { socketKit } from './kit/socket.mjs'
const k = socketKit()
const { parts, box, cyl, rect, disc, label, socket, leg } = k
socket({ w: 100, d: 80, holes: [[-30, -15], [30, -15], [-30, 15], [30, 15]], front: 'PRESS', back: '12 MM', bottom: '4 PIN' })
for (const x of [-30, 30]) for (const z of [-15, 15]) leg(x, z, -13, -27)
const body = box('body', 0, -27 - 11, 0, 72, 22, 72, 'tread')
for (const face of ['front', 'back', 'left', 'right']) rect(body, face, 6, 8, 60, 3, 'ink-2', 1, false)
const plate = box('plate', 0, -49 - 1.5, 0, 72, 3, 72, 'raised')
for (const [x, y] of [[4, 4], [60, 4], [4, 60], [60, 60]]) disc(plate, 'top', x, y, 8, 'ink-2', 1)
cyl('stem', 0, -52 - 4, 0, 30, 8, 'line-strong')
cyl('cap', 0, -60 - 8, 0, 48, 16, 'rust')
cyl('cap-top', 0, -76 - 1, 0, 40, 2, 'red-ink')
const archived = { name: 'Push button', parts }

// ---- Simulation backfill (2026-11): archived model in archive/push-button.mjs, sim facts in push-button.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: Hub scale (archived scale 6 units/mm), legs snapped to the grid (4 x 2 holes), socket tails as pins.
const K = sim.PITCH / 2.54 / 6
const { parts: P2 } = sim.scaleSpec(archived, K)
const legs = sim.resocket(P2)
const pick = (sx, sz) => legs.find(([x, z]) => Math.sign(x) === sx && Math.sign(z) === sz)
const sock = sim.byId(P2, 'socket')
const t = sim.gridPins({ names: ['A', 'A_2', 'B', 'B_2'], at: [pick(-1, -1), pick(1, -1), pick(-1, 1), pick(1, 1)], y: sock.box[1] + sock.box[4] / 2 })
export default { name: archived.name, parts: [...P2, ...t.parts], markers: [...t.markers, { name: 'PRESS', at: sim.topOf(sim.byId(P2, 'cap-top')), dir: '-y', part: 'cap', travel: 2 }] }
