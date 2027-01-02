// Two galvanised nails: steel nails with a zinc coat.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, label } = builder()

for (const [n, z, turn] of [[1, -14, 0], [2, 20, 14]]) {
  cyl(`head-${n}`, -64, -14, z, 28, 6, 'line-strong', 'x', { rotate: [0, turn, 0] })
  cyl(`shaft-${n}`, turn ? 4 : 0, -14, turn ? z - 15 : z, 13, 122, 'blue', 'x', { rotate: [0, turn, 0] })
  for (let i = 0; i < 4; i++) cyl(`ring-${n}-${i}`, -48 + i * 8, -14, turn ? z - 2 - i * 2 : z, 14.5, 2, 'muted', 'x', { rotate: [0, turn, 0], line: false })
}
cyl('point-1', 65, -14, -14, 8, 10, 'muted', 'x')
cyl('point-2', 66, -14, -10 - 0, 7, 8, 'muted', 'x')
const card = box('card', 0, -2, 4, 130, 4, 72, 'amber')
label(card, 'top', 4, 56, 122, 12, 'ZINC COATED', 9)
label(card, 'bottom', 0, 28, 130, 14, '2 NAILS - ZN', 10)
box('strap', 16, -12, 2, 12, 22, 56, 'raised')

export default { name: 'Zinc-coated nail', parts }
