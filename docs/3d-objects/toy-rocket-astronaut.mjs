// Toy 8 of 8 (level 8 badge): Rocket Astronaut. An original tin rocket with a round window; a small astronaut waves from an open hatch.
// Front is +z. Floor is y = 0. No pins, no markers.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label } = builder()

// Fins (three, on the left, right and back) and the engine, so the rocket stands on its fins.
for (const s of [-1, 1]) {
  box('fin', s * 34, -30, 0, 8, 56, 26, 'rust')
  box('fin-tip', s * 38, -10, 0, 12, 20, 26, 'rust')
  box('fin-edge', s * 34, -59, 0, 8, 3, 22, 'line-strong', { decals: [] })
}
box('fin-back', 0, -30, -34, 26, 56, 8, 'rust')
box('fin-back-tip', 0, -10, -38, 26, 20, 12, 'rust')
cyl('nozzle', 0, -17, 0, 26, 12, 'line-strong')
cyl('nozzle-ring', 0, -23, 0, 32, 4, 'gold')

// Body: a tin tube, a worn cream shell with colour bands.
cyl('body', 0, -70, 0, 56, 96, 'raised')
cyl('band-low', 0, -30, 0, 59, 6, 'blue')
cyl('band-mid', 0, -116, 0, 59, 4, 'blue')
// Nose cone: stacked cylinders, stepping in smoothly.
;[[52, -123], [46, -130], [38, -137], [30, -144], [22, -151], [14, -158]].forEach(([d, y]) => cyl('nose', 0, y, 0, d, 8, 'red-ink'))
cyl('nose-tip', 0, -164, 0, 8, 6, 'gold')
cyl('antenna', 0, -171, 0, 2.5, 10, 'line-strong')
cyl('antenna-ball', 0, -177, 0, 6, 6, 'gold')

// Round window with a rim and a glint (front, upper), clear of the astronaut.
cyl('window-rim', 0, -98, 28, 28, 4, 'gold', 'z')
cyl('window', 0, -98, 30, 22, 4, 'glass', 'z')
cyl('window-glint', 5, -103, 32.5, 5, 2, 'raised', 'z')
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2
  cyl('rivet', Math.cos(a) * 16, -98 + Math.sin(a) * 16, 30, 2.6, 2, 'line-strong', 'z')
}

// Open hatch below the window: a dark opening in a frame, the astronaut inside.
box('hatch-frame', 0, -56, 26, 38, 40, 4, 'gold')
box('hatch-inside', 0, -56, 28.5, 32, 34, 2, 'ink-2')
// Astronaut: torso, helmet, visor, antenna nub, one arm up in a wave.
box('astro-body', 0, -48, 30, 20, 18, 8, 'sand')
box('astro-belt', 0, -43, 34.5, 20, 3, 2, 'rust', { decals: [] })
cyl('helmet', 0, -64, 31, 24, 12, 'raised', 'z')
cyl('visor', 0, -64, 37.5, 16, 2.5, 'glass', 'z')
cyl('visor-glint', 3, -67, 39, 4, 1.5, 'raised', 'z')
cyl('helmet-nub', -9, -76, 31, 3, 5, 'rust')
// Waving arm tilted outward on the right, with a mitten; the other arm rests down.
box('astro-arm', 18, -62, 31, 7, 20, 7, 'sand', { rotate: [0, 0, -28], decals: [] })
cyl('astro-hand', 25, -75, 31, 9, 6, 'raised', 'z')
box('astro-arm-2', -14, -46, 31, 6, 12, 6, 'sand', { decals: [] })
cyl('hinge-1', 21, -70, 28, 3, 6, 'line-strong')
cyl('hinge-2', 21, -42, 28, 3, 6, 'line-strong')

// Worn paint on the shell.
box('wear-1', -14, -112, 24, 9, 5, 2, 'sand', { decals: [], line: false })
box('wear-2', 19, -34, 21, 7, 4, 2, 'amber', { decals: [], line: false })

// Back: a name plate, a seam, a tin patch and panel studs.
const plate = box('plate', 0, -80, -28.5, 30, 14, 3, 'sand')
label(plate, 'back', 2, 2, 26, 10, 'RK-08', 8)
box('seam', 0, -48, -28, 40, 2, 3, 'line-strong', { decals: [] })
box('patch', 0, -104, -28, 20, 14, 3, 'amber', { decals: [] })
for (const [x, y] of [[-8, -108], [8, -108], [-8, -100], [8, -100]]) cyl('stud', x, y, -29.5, 3, 2, 'line-strong', 'z')
for (const x of [-12, 0, 12]) box('vent', x, -34, -29, 5, 10, 2, 'ink-2', { decals: [], line: false })

// Underside: ring of rivets on the nozzle plate and a scorch ring on the floor.
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2
  cyl('nozzle-rivet', Math.cos(a) * 14, -11, Math.sin(a) * 14, 3, 3, 'line-strong', 'y')
}
cyl('nozzle-hole', 0, -11, 0, 14, 3, 'ink')
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2 + 0.4
  box('scorch', Math.cos(a) * 24, -1.5, Math.sin(a) * 24, 9, 3, 3, 'line-strong', { rotate: [0, -(a * 180) / Math.PI, 0], decals: [], line: false })
}

// Alive: little exhaust puffs on the floor and a spark under the engine.
for (const [x, z, w] of [[-46, 22, 14], [44, 26, 12], [-40, -30, 12], [30, -46, 14]]) {
  box('puff', x, -w / 2, z, w, w, w, 'raised', { rotate: [0, 30, 0] })
}
box('spark', 0, -4, 0, 10, 8, 10, 'amber', { decals: [], rotate: [0, 45, 0] })

export default { name: 'Rocket Astronaut', parts, markers: [] }
