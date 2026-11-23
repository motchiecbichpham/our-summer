// #33 Micro servo (SG90): translucent blue body with mounting ears, gear tower, white cross horn, brown/red/orange lead. Scale 5 units per mm.
import { socketKit } from './kit/socket.mjs'
const k = socketKit()
const { parts, box, cyl, rect, disc, label } = k
const body = box('body', 0, -56, 0, 115, 112, 61, 'blue')
label(body, 'front', 0, 34, 115, 16, 'SG90', 10)
label(body, 'front', 0, 52, 115, 10, 'MICRO SERVO 9G', 5, 'ink-2')
rect(body, 'front', 0, 20, 115, 1.5, 'line-strong', 0.8, false)
rect(body, 'front', 0, 92, 115, 1.5, 'line-strong', 0.8, false)
label(body, 'back', 0, 40, 115, 14, '180 DEG', 7)
for (const face of ['left', 'right']) rect(body, face, 6, 20, 49, 1.5, 'line-strong', 0.8, false)
for (const [x, y] of [[14, 10], [92, 10], [14, 42], [92, 42]]) disc(body, 'bottom', x, y, 8, 'line-strong', 1)
const ears = box('ears', 0, -84, 0, 162, 8, 61, 'blue')
for (const x of [6, 144]) disc(ears, 'top', x, 22, 12, 'ink', 1.2)
cyl('tower', 28, -112 - 10, 0, 60, 20, 'blue')
cyl('tower-2', -4, -112 - 6, 0, 30, 12, 'blue')
cyl('spline', 28, -132 - 6, 0, 22, 12, 'raised')
const h1 = box('horn', 28, -144 - 4, 0, 110, 8, 22, 'raised')
const h2 = box('horn-2', 28, -144 - 4, 0, 22, 8, 110, 'raised')
for (let i = 0; i < 4; i++) { disc(h1, 'top', 4 + i * 9, 8, 5, 'ink', 1, false); disc(h1, 'top', 101 - 4 - i * 9 - 5 + 5, 8, 5, 'ink', 1, false) }
disc(h1, 'top', 49, 5, 12, 'line-strong', 1)
for (const [i, c] of ['tread', 'red-ink', 'rust'].entries()) k.cyl('lead', -20 + i * 8, -10, -30 - 50, 7, 100, c, 'z')
const plug = box('plug', -12, -10, -140, 30, 14, 22, 'tread')
for (let i = 0; i < 3; i++) disc(plug, 'back', 4 + i * 8, 4, 5, 'ink', 1, false)
const archived = { name: 'Servo', parts }

// ---- Simulation backfill (2026-11): archived model in archive/servo.mjs, sim facts in servo.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B (no rescale): the plug holes were 8 apart; they move to Hub PITCH, in lead order (brown, red, orange from -x).
// The cross horn's second arm shares the id 'horn' so both arms turn together.
const P2 = archived.parts
sim.byId(P2, 'horn-2').id = 'horn'
const pl = sim.byId(P2, 'plug')
const [px, py, pz, pw, ph, pd] = pl.box
pl.decals = pl.decals.filter((d) => !(d.face === 'back' && d.disc))
const xs = [px - 10, px, px + 10]
for (const x of xs) pl.decals.push({ face: 'back', disc: [px + pw / 2 - x - 2.5, 4, 5], color: 'ink', depth: 1, line: false })
const hornTop = sim.topOf(P2.find((p) => p.id === 'horn'))
export default {
  name: archived.name, parts: P2,
  markers: [...sim.socketRow({ row: 'J1', names: ['GND', 'VCC', 'PWM'], start: [xs[0], py - ph / 2 + 6.5, pz - pd / 2], dir: '-z' }),
    { name: 'PIVOT_SHAFT', at: hornTop, dir: '-y', part: 'horn', range: [0, 180] }],
}
