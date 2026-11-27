// Toy 3 of 8 (level 3 badge): Rubber Duck Captain. An original yellow rubber duck in a paper sailor's hat, right wing raised in a salute, eyes open.
// Front is +z (beak). Floor is y = 0. No pins, no markers.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label } = builder()

// Body: plump rubber body, a tail wedge, a cheek of lighter wear on the belly.
const body = box('body', 0, -29, -2, 72, 46, 80, 'gold')
box('chest', 0, -34, 30, 62, 34, 18, 'gold')
box('tail', 0, -42, -48, 26, 16, 16, 'gold')
box('tail-tip', 0, -52, -57, 16, 10, 10, 'gold')
box('belly', 0, -8, 0, 62, 5, 70, 'sand')
// Webbed orange feet, flat on the floor.
for (const s of [-1, 1]) {
  box('foot', s * 20, -3, 28, 24, 6, 28, 'rust')
  for (const t of [-8, 0, 8]) box('toe', s * 20 + t, -3, 44, 6, 6, 6, 'rust', { decals: [], line: false })
}

// Neck and head, big and round-ish (blocks), face toward the front-right.
box('neck', 0, -62, 20, 38, 22, 32, 'gold')
const head = box('head', 0, -80, 24, 58, 46, 48, 'gold')
// Eyes open: white lens, dark pupil, glint. Front face of the head is 52 x 42.
for (const x of [11, 35]) {
  disc(head, 'front', x, 12, 12, 'raised', 3)
  disc(head, 'front', x + 3, 15, 7, 'ink', 4)
  disc(head, 'front', x + 6.5, 15.5, 2.5, 'raised', 4.5, false)
}
for (const x of [10, 38]) rect(head, 'front', x, 8, 10, 2, 'ink', 1, false) // brows
rect(head, 'front', 3, 26, 8, 5, 'rust', 0.8, false) // cheeks
rect(head, 'front', 47, 26, 8, 5, 'rust', 0.8, false)
// Beak: two flat orange plates, a little open.
box('beak-top', 0, -74, 54, 32, 6, 20, 'rust')
box('beak-bottom', 0, -68, 52, 28, 5, 16, 'rust')
box('nostril-l', -5, -77.5, 62, 3, 1.5, 3, 'ink', { decals: [], line: false })
box('nostril-r', 5, -77.5, 62, 3, 1.5, 3, 'ink', { decals: [], line: false })

// Paper sailor's hat: a folded boat with a blue band, upturned ends, a tiny star.
const hat = box('hat', 0, -108, 24, 56, 12, 44, 'raised')
box('hat-band', 0, -102, 24, 58, 4, 46, 'blue')
box('hat-crease', 0, -116, 24, 44, 5, 3, 'sand', { decals: [] })
box('hat-point-l', -32, -112, 24, 10, 12, 30, 'raised', { rotate: [0, 0, 20] })
box('hat-point-r', 32, -112, 24, 10, 12, 30, 'raised', { rotate: [0, 0, -20] })
box('hat-fold', 0, -116, 6, 40, 4, 3, 'line-strong', { decals: [], line: false })
disc(hat, 'front', 25, 3, 7, 'rust', 1.2, false)

// Salute: right wing (+x) bends up, wingtip at the hat brim. Left wing rests at the side.
box('wing-r-arm', 42, -44, 8, 12, 14, 28, 'gold')
box('wing-r-up', 46, -64, 20, 10, 36, 16, 'gold', { rotate: [0, 0, -6] })
box('wing-r-tip', 42, -86, 30, 8, 10, 12, 'sand')
box('wing-l', -38, -32, 4, 8, 28, 40, 'gold', { rotate: [0, 0, 4] })
box('wing-l-fold', -42.5, -30, 6, 2, 3, 28, 'sand', { decals: [], line: false })

// Back: a stamped name plate on the back, a worn patch, a seam line.
const plate = box('plate', 0, -34, -42, 30, 14, 3, 'raised')
label(plate, 'back', 2, 2, 26, 10, 'DUCK-03', 8)
box('seam', 0, -29, -41, 72, 2, 2, 'line-strong', { decals: [], line: false })
box('wear-1', 18, -48, -40, 9, 6, 2, 'sand', { decals: [], line: false })
box('wear-2', -22, -22, -40, 8, 5, 2, 'sand', { decals: [], line: false })
for (const x of [-30, 30]) cyl('stud', x, -40, -42, 4, 3, 'line-strong', 'z')
// Back of head and hat: a squeeze hole and a hat fold.
cyl('squeeze-hole', 0, -80, 2.5, 8, 2, 'ink', 'z')
box('hat-back-fold', 0, -108, 1.5, 30, 3, 2, 'blue', { decals: [], line: false })

// Underside: rubber vent slots and a ring on the belly, so the bottom reads too.
for (const x of [-18, -6, 6, 18]) box('vent', x, -5.2, 0, 5, 1.5, 22, 'line-strong', { decals: [], line: false })
cyl('belly-ring', 0, -5.5, -28, 14, 2, 'rust', 'y')

// Alive: little water ripples on the floor around the feet.
for (const [x, z, w, ry] of [[-50, 12, 16, 20], [52, 20, 14, -22], [-38, -46, 14, -25], [42, -46, 14, 24]]) {
  box('ripple', x, -1.5, z, w, 3, 3, 'line-strong', { rotate: [0, ry, 0], decals: [] })
}

export default { name: 'Rubber Duck Captain', parts, markers: [] }
