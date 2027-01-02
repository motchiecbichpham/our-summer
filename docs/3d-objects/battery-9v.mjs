// A 9-volt block battery with its two snap terminals.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, label, screws } = builder()

const body = box('body', 0, -60, 0, 68, 112, 42, 'ink-2')
box('band', 0, -98, 0, 69, 36, 43, 'gold')
for (const face of ['front', 'back']) label(body, face, 0, 52, 68, 24, '9V', 14, 'raised')
label(body, 'front', 0, 82, 68, 10, 'ALKALINE', 7, 'raised')
label(body, 'back', 0, 82, 68, 10, 'NO MAINS', 7, 'glow')
for (const face of ['left', 'right']) rect(body, face, 8, 50, 26, 46, 'muted', 1.5)
const top = box('top', 0, -118, 0, 64, 4, 38, 'line-strong')
label(top, 'top', 2, 24, 26, 12, '+', 12, 'red-ink')
label(top, 'top', 36, 24, 26, 12, '-', 12)
cyl('plus', -16, -124, -4, 16, 10, 'line-strong')
cyl('plus-dip', -16, -129.5, -4, 8, 1.5, 'ink-2')
cyl('minus', 16, -124, -4, 22, 10, 'line-strong')
cyl('minus-dip', 16, -129.5, -4, 14, 1.5, 'ink-2')
const foot = box('foot', 0, -2, 0, 64, 4, 38, 'line-strong')
screws(foot, 'bottom', 64, 38, 4, 5)
label(foot, 'bottom', 0, 13, 64, 12, '6LR61', 9)

export default { name: '9 V battery', parts }
