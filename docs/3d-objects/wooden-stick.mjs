// A wooden skewer held by a clothes peg, ready to hang in a cup.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, label } = builder()

cyl('stick', 0, -86, 0, 9, 172, 'wood')
cyl('tip', 0, -2, 0, 5, 4, 'sand')
for (const [i, y] of [[0, -40], [1, -74], [2, -150]]) cyl(`grain-${i}`, 0, y, 0, 10, 2, 'gold', 'y', { line: false })
const front = box('peg-front', 0, -116, 9, 84, 16, 10, 'sand')
const back = box('peg-back', 0, -116, -9, 84, 16, 10, 'sand')
label(front, 'front', 4, 3, 40, 10, 'PEG', 7)
rect(front, 'front', 60, 4, 18, 8, 'wood', 1.5)
rect(back, 'back', 8, 6, 60, 4, 'wood', 1.5, false)
cyl('spring', 18, -116, 0, 12, 24, 'muted', 'z')
for (let i = 0; i < 5; i++) box(`sugar-${i}`, i % 2 ? 5 : -5, -10 - i * 8, i % 3 ? 4 : -4, 8, 8, 8, 'raised', { rotate: [20, 30 * i, 15] })

export default { name: 'Wooden stick', parts }
