// Toy 1 of 8 (level 1 badge): Wind-up Mouse. An original tin mouse on wheels, big round ears, a brass key mid-turn, eyes open.
// Front is +z (nose). Floor is y = 0. No pins, no markers.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label, screws } = builder()

// Body: low chassis, head wedge and a back hump (tin shell, a little worn).
const chassis = box('chassis', 0, -34, 0, 56, 36, 90, 'blue')
const head = box('head', 0, -44, 38, 44, 40, 30, 'blue')
const hump = box('hump', 0, -58, -14, 48, 14, 52, 'blue')
const belly = box('belly', 0, -18, 0, 58, 5, 92, 'raised')
box('snout', 0, -34, 58, 14, 12, 10, 'raised')
box('nose', 0, -36, 65, 9, 8, 5, 'red-ink')

// Eyes open: white lens, dark pupil, tiny glint (front face of the head, 40 x 30).
for (const x of [5, 26]) {
  disc(head, 'front', x, 5, 13, 'raised', 3)
  disc(head, 'front', x + 3.5, 8.5, 7, 'ink', 4)
  disc(head, 'front', x + 8, 9, 2.5, 'raised', 4.5, false)
}
for (const x of [3, 33]) rect(head, 'front', x, 24, 8, 5, 'rust', 0.8, false)
for (const s of [-1, 1]) {
  // whiskers
  box('whisker-a', s * 30, -36, 50, 16, 1.2, 1.5, 'ink', { rotate: [0, 0, s * 8], decals: [] })
  box('whisker-b', s * 30, -31, 50, 16, 1.2, 1.5, 'ink', { rotate: [0, 0, -s * 8], decals: [] })
  // big round ears: tin disc, pink-ish inner
  cyl('ear', s * 25, -70, 30, 36, 5, 'rust', 'z')
  cyl('ear-in', s * 25, -70, 33, 26, 2, 'sand', 'z')
  cyl('ear-rim', s * 25, -70, 26, 38, 2, 'line-strong', 'z')
}

// Wheels: tread tyres with brass hubs, on two axles.
for (const z of [28, -30]) {
  cyl('axle', 0, -12, z, 4, 72, 'line-strong', 'x')
  for (const s of [-1, 1]) {
    cyl('wheel', s * 34, -12, z, 24, 8, 'tread', 'x')
    cyl('hub', s * 37, -12, z, 12, 4, 'gold', 'x')
    cyl('hub-cap', s * 39, -12, z, 4, 2, 'line-strong', 'x')
  }
}

// Brass wind-up key, mid-turn (rotated about the vertical stem).
const KX = 0, KZ = -14, ANG = 35
cyl('key-stem', KX, -74, KZ, 6, 20, 'gold', 'y')
cyl('key-base', KX, -67, KZ, 14, 3, 'gold', 'y')
box('key-grip', KX, -86, KZ, 8, 5, 40, 'gold', { rotate: [0, ANG, 0], decals: [] })
const r = (ANG * Math.PI) / 180
for (const s of [-1, 1]) {
  const dx = Math.sin(r) * 20 * s, dz = Math.cos(r) * 20 * s
  cyl('key-lobe', KX + dx, -86, KZ + dz, 20, 5, 'gold', 'y')
  cyl('key-hole', KX + dx, -86, KZ + dz, 9, 5.6, 'ink-2', 'y', { line: false })
}

// Tail: a curled string of little tin links.
const tail = [[0, -20, -50], [3, -20, -58], [8, -22, -65], [12, -26, -70], [12, -31, -75]]
tail.forEach(([x, y, z], i) => box(`tail-${i}`, x, y, z, 5, 5, 11, i % 2 ? 'rust' : 'line-strong', { decals: [] }))

// Sides: seam, rivets, worn patches.
for (const f of ['left', 'right']) {
  rect(chassis, f, 0, 14, 90, 2, 'line-strong', 0.8, false)
  rect(chassis, f, 8, 4, 22, 9, 'sand', 0.8, false)
  rect(chassis, f, 60, 20, 14, 8, 'sand', 0.8, false)
  for (const x of [8, 40, 78]) disc(chassis, f, x, 6, 4, 'line-strong', 1)
  rect(hump, f, 8, 5, 30, 2, 'line-strong', 0.8, false)
  rect(head, f, 6, 8, 14, 10, 'sand', 0.8, false)
  disc(head, f, 20, 20, 5, 'line-strong', 1)
}
// Back: key slot, panel, name plate, screws.
rect(hump, 'back', 6, 2, 36, 10, 'ink-2', 0.8)
label(hump, 'back', 6, 2, 36, 10, 'WIND ME', 7, 'raised')
rect(chassis, 'back', 8, 20, 40, 12, 'sand', 1)
label(chassis, 'back', 8, 21, 40, 10, 'TIN-01', 8)
for (const x of [12, 40]) disc(chassis, 'back', x, 2, 5, 'line-strong', 1)
// Bottom: plate, screws, label, vent slots.
screws(belly, 'bottom', 58, 92, 6, 5)
rect(belly, 'bottom', 14, 22, 28, 46, 'ink-2', 1)
label(belly, 'bottom', 14, 40, 28, 10, 'MOUSE', 6, 'raised')
for (const y of [28, 33, 56, 61]) rect(belly, 'bottom', 20, y, 16, 2, 'ink', 0.8, false)
// Top of the hump: seam and a worn spot.
rect(hump, 'top', 4, 6, 40, 2, 'line-strong', 0.8, false)
rect(hump, 'top', 30, 30, 12, 10, 'sand', 0.8, false)
rect(head, 'top', 6, 6, 32, 2, 'line-strong', 0.8, false)

export default { name: 'Wind-up Mouse', parts, markers: [] }
