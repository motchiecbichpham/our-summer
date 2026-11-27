// Toy 7 of 8 (level 7 badge): Kite Dragon. An original diamond kite whose frame forms a dragon's head, on a small wooden stand, with a ribbon tail.
// Front is +z. Floor is y = 0 (y is down, so higher = more negative). No pins, no markers.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label } = builder()

// Stand: a wooden base with a pole at the back of the kite.
const base = box('base', 0, -5, 0, 84, 10, 60, 'amber')
for (const [x, y] of [[8, 8], [70, 8], [8, 42], [70, 42]]) disc(base, 'bottom', x, y, 6, 'line-strong', 1)
label(base, 'bottom', 22, 22, 40, 14, 'KD-07', 9)
for (const y of [14, 22, 30, 38]) rect(base, 'top', 14, y, 8, 1.5, 'line-strong', 1, false)
rect(base, 'front', 6, 3, 72, 1.5, 'sand', 1, false)
rect(base, 'back', 30, 3, 24, 4, 'ink-2', 1)
cyl('pole', 0, -36, -8, 8, 52, 'sand')
cyl('pole-collar', 0, -12, -8, 14, 6, 'rust')
cyl('pole-tip', 0, -64, -8, 10, 4, 'gold')

// Kite: a diamond (square turned 45 degrees). Frame behind, sail in front, a lighter face diamond on it.
const CY = -108
box('frame', 0, CY, -3, 72, 72, 8, 'amber', { rotate: [0, 0, 45] })
box('sail', 0, CY, 1, 60, 60, 10, 'green', { rotate: [0, 0, 45] })
box('face', 0, CY + 2, 3, 40, 40, 10, 'mint', { rotate: [0, 0, 45] })
// Back: cross sticks, a bridle knot and a name plate.
box('spar-h', 0, CY, -9, 100, 4, 4, 'sand', { decals: [] })
box('spar-v', 0, CY, -9, 4, 100, 4, 'sand', { decals: [] })
cyl('bridle-knot', 0, CY + 10, -13, 9, 4, 'rust', 'z')
const plate = box('plate', 0, CY - 22, -12, 26, 12, 3, 'raised')
label(plate, 'back', 2, 1.5, 22, 9, 'KITE-07', 7)
for (const [x, y] of [[-24, 0], [24, 0], [0, 40], [0, -40]]) cyl('lash', x, CY + y, -12, 6, 4, 'line-strong', 'z')
for (const [x, y] of [[-14, -14], [14, 16], [-18, 18]]) box('patch', x, CY + y, -12, 9, 7, 2, 'blue', { decals: [], line: false, rotate: [0, 0, 20] })

// Dragon head: eyes, brows, snout, nostrils, mouth, teeth, horns, whiskers, cheek spots.
for (const s of [-1, 1]) {
  const eye = box('eye', s * 13, CY - 8, 9, 14, 14, 6, 'raised')
  disc(eye, 'front', 4.5, 4.5, 6, 'ink', 3)
  disc(eye, 'front', 8.5, 2.5, 2.5, 'raised', 4, false)
  box('brow', s * 13, CY - 17, 10, 17, 3.5, 4, 'rust', { rotate: [0, 0, s * -14], decals: [] })
  box('horn', s * 24, CY - 36, -1, 10, 22, 8, 'rust', { rotate: [0, 0, s * -28], decals: [] })
  box('horn-tip', s * 31, CY - 49, -1, 5, 10, 6, 'gold', { rotate: [0, 0, s * -28], decals: [] })
  box('nostril', s * 6, CY + 7, 20, 4, 4, 2.5, 'ink', { decals: [], line: false })
  box('cheek', s * 20, CY + 10, 7, 7, 7, 3, 'rust', { decals: [], line: false })
  box('whisker', s * 34, CY + 10, 4, 22, 3, 4, 'gold', { rotate: [0, 0, s * -10], decals: [] })
  box('whisker-curl', s * 47, CY + 14, 4, 7, 3, 4, 'gold', { rotate: [0, 0, s * -50], decals: [] })
  box('tooth', s * 8, CY + 24, 18, 4, 5, 3, 'raised', { decals: [], line: false })
}
box('snout', 0, CY + 11, 13, 28, 20, 14, 'sand')
box('mouth', 0, CY + 18, 20.5, 24, 2.4, 2.5, 'ink', { decals: [] })
box('nose-ridge', 0, CY - 2, 11, 6, 12, 4, 'rust', { decals: [] })
// Worn paint on the sail.
box('wear', -22, CY + 22, 7, 8, 5, 2, 'sand', { decals: [], line: false, rotate: [0, 0, 20] })
box('wear', 24, CY - 24, 7, 7, 5, 2, 'amber', { decals: [], line: false })

// Alive: the dragon puffs a little cloud and a spark from its nostril.
cyl('puff', 16, CY + 4, 22, 8, 4, 'raised', 'z')
cyl('puff', 24, CY - 2, 22, 5, 4, 'raised', 'z')
box('spark', 29, CY - 8, 22, 5, 5, 3, 'gold', { rotate: [0, 0, 45], decals: [] })

// Ribbon tail: overlapping strips hang from the bottom corner in a gentle S, with red bows, then lie on the floor.
const tcol = ['rust', 'gold', 'blue', 'rust', 'gold', 'blue']
tcol.forEach((c, i) => box(`tail-${i}`, 5 * Math.sin(i * 1.2), -56 + i * 7.2 + 6, 0, 9, 12, 3, c, { decals: [] }))
for (const [x, y] of [[4, -50], [-1, -36], [4, -22]]) box('bow', x, y, 1.5, 13, 5, 3, 'red-ink', { rotate: [0, 0, 20], decals: [] })
box('tail-floor', -12, -11.5, 8, 30, 3, 9, 'rust', { rotate: [0, -35, 0], decals: [] })
box('tail-floor-end', -32, -12.5, 20, 12, 5, 8, 'gold', { rotate: [0, -35, 0], decals: [] })

export default { name: 'Kite Dragon', parts, markers: [] }
