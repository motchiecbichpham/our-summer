// #39 7-segment LED display (1 digit, 0.56 inch): white body showing a lit "3." on a dark face, 10 legs in a header socket. Scale 8 units per mm.
import { socketKit } from './kit/socket.mjs'
const k = socketKit()
const { parts, box, rect, disc, label, socket, leg } = k
const holes = []
for (const z of [-61, 61]) for (let i = 0; i < 5; i++) holes.push([-40 + i * 20, z])
socket({ w: 120, d: 150, h: 12, holes, front: 'G F - A B', back: 'E D - C DP', bottom: '10 PIN' })
for (const [x, z] of holes) leg(x, z, -11, -26, 4)
const W = 101, D = 152
const body = box('body', 0, -26 - 32, 0, W, 64, D, 'raised')
rect(body, 'top', 8, 8, W - 16, D - 16, 'ink-2', 1.5)
const lit = 'rust', dim = 'muted'
const seg = (x, y, w, h, on) => rect(body, 'top', x, y, w, h, on ? lit : dim, 1.6, false)
seg(30, 20, 40, 9, true)
seg(72, 30, 9, 40, true)
seg(72, 82, 9, 40, true)
seg(30, 122, 40, 9, true)
seg(20, 82, 9, 40, false)
seg(20, 30, 9, 40, false)
seg(30, 71, 40, 9, true)
disc(body, 'top', 84, 128, 10, lit, 1.6, false)
label(body, 'front', 0, 20, W, 14, '5161AS', 7)
label(body, 'back', 0, 20, W, 14, 'COMMON -', 6, 'ink-2')
for (const face of ['left', 'right']) rect(body, face, 8, 8, D - 16, 2, 'line-strong', 0.8, false)
const archived = { name: '7-segment LED', parts }

// ---- Simulation backfill (2026-11): archived model in archive/seven-segment.mjs, sim facts in seven-segment.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: Hub scale (archived scale 8 units/mm), legs snapped to the grid, socket tails as pins.
// Fixes: the socket labels were on the wrong rows (the digit's top is the back, so the G F COM A B row is the back row);
// the segments were decals and become parts so each can light.
const K = sim.PITCH / 2.54 / 8
const { parts: P2 } = sim.scaleSpec(archived, K)
const legs = sim.resocket(P2)
const front = sim.socketTails(P2, legs.filter(([, z]) => z > 0), ['E', 'D', 'COM', 'C', 'DP'], { row: 'J1' })
const back = sim.socketTails(P2, legs.filter(([, z]) => z < 0), ['G', 'F', 'COM_2', 'A', 'B'], { row: 'J2' })
const sock = sim.byId(P2, 'socket')
for (const d of sock.decals) if (d.label && d.face === 'front') d.text = 'E D - C DP'
for (const d of sock.decals) if (d.label && d.face === 'back') d.text = 'B A - F G'
const bodyS = sim.byId(P2, 'body')
const segs = bodyS.decals.filter((d) => d.rect && d.face === 'top' && d.depth === 1.6)
bodyS.decals = bodyS.decals.filter((d) => !segs.includes(d))
const top = bodyS.box[1] - bodyS.box[4] / 2
const x0 = bodyS.box[0] - bodyS.box[3] / 2, z0 = bodyS.box[2] - bodyS.box[5] / 2
const ids = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
segs.forEach((d, i) => {
  const [u, v, w, h] = d.rect
  P2.push({ id: `seg-${ids[i].toLowerCase()}`, box: [x0 + u + w / 2, top - 0.8, z0 + v + h / 2, w, 1.6, h], color: d.color, line: false })
})
sim.discToPart(P2, bodyS, (d) => d.disc && d.face === 'top', 'seg-dp')
const emits = [...ids, 'DP'].map((s) => { const p = sim.byId(P2, `seg-${s.toLowerCase()}`); return { name: `EMIT_${s}`, at: sim.topOf(p), dir: '-y', part: p.id } })
export default { name: archived.name, parts: [...P2, ...front.parts, ...back.parts], markers: [...front.markers, ...back.markers, ...emits] }
