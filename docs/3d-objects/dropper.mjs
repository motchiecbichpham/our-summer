// A dropper lying on its side: a rubber bulb, a clear tube and one drop.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, label } = builder()

cyl('tube', 14, -16, 0, 15, 100, 'blue', 'x')
cyl('liquid', 30, -16, 0, 16, 50, 'glass', 'x', { line: false })
cyl('taper', 72, -16, 0, 9, 18, 'blue', 'x')
cyl('tip', 86, -16, 0, 5, 12, 'blue', 'x')
cyl('collar', -40, -16, 0, 24, 12, 'line-strong', 'x')
cyl('bulb', -66, -16, 0, 28, 42, 'rust', 'x')
cyl('bulb-end', -89, -16, 0, 18, 6, 'rust', 'x')
for (let i = 0; i < 4; i++) box(`mark-${i}`, -18 + i * 16, -25, 0, 2, 3, i % 2 ? 8 : 12, 'ink-2', { line: false })
const rest = box('rest', -4, -4, 0, 40, 8, 34, 'sand')
label(rest, 'bottom', 0, 11, 40, 12, '1 ML', 8)
label(rest, 'front', 0, 0, 40, 8, 'DROPPER', 6)
;[14, 16, 12, 6].forEach((d, i) => cyl(`drop-${i}`, 102, -3 - i * 5, 14, d, 5, 'glass', 'y', { line: i === 0 || i === 3 }))

export default { name: 'Dropper', parts }
