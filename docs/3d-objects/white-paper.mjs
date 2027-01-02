// A small stack of white paper with a curled corner.
import { builder } from './kit/helpers.mjs'
const { parts, box, rect, label } = builder()

for (let i = 0; i < 3; i++) box(`sheet-${i}`, i * 2 - 2, -1.5 - i * 3, 2 - i * 2, 170, 3, 200, i === 1 ? 'sand' : 'raised', { rotate: [0, i * 2 - 2, 0] })
const top = box('top', 0, -10.5, 0, 168, 2, 198, 'raised')
for (const [x, y, w, h] of [[10, 10, 148, 1.5], [10, 186, 148, 1.5], [10, 10, 1.5, 178], [157, 10, 1.5, 178]]) rect(top, 'top', x, y, w, h, 'line-strong', 1, false)
box('curl', 76, -14, 92, 22, 2, 22, 'sand', { rotate: [0, 45, 24] })
const pad = box('pad', 0, -0.4, 0, 90, 1.6, 40, 'blue', { line: false })
label(pad, 'bottom', 0, 8, 90, 12, 'PAPER', 10)
label(pad, 'bottom', 0, 22, 90, 10, 'A5 - 80 G', 7)

export default { name: 'White paper', parts, markers: [{ name: 'OPENING', at: [0, -11.5, 0], dir: '-y' }] }
