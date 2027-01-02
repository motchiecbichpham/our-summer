// A tube of vitamin C tablets with two tablets in front.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label } = builder()

cyl('tube', 0, -62, 0, 56, 124, 'raised')
cyl('band-low', 0, -14, 0, 57, 10, 'rust')
cyl('band-high', 0, -108, 0, 57, 10, 'rust')
// Thin plates on the round tube, so every label sits in front of it.
const front = box('label-front', 0, -62, 28, 40, 66, 5, 'amber')
label(front, 'front', 0, 8, 40, 12, 'VITAMIN', 7)
label(front, 'front', 0, 24, 40, 26, 'C', 14, 'red-ink')
const back = box('label-back', 0, -62, -28, 40, 66, 5, 'amber')
label(back, 'back', 0, 12, 40, 10, '500 MG', 7)
for (let i = 0; i < 3; i++) rect(back, 'back', 6, 32 + i * 8, i % 2 ? 18 : 28, 3, 'ink-2', 2, false)
for (const [face, x] of [['left', -28], ['right', 28]]) disc(box(`label-${face}`, x, -62, 0, 5, 50, 34, 'glow'), face, 5, 13, 24, 'rust', 2)
cyl('cap', 0, -132, 0, 60, 18, 'rust')
cyl('cap-top', 0, -142, 0, 46, 3, 'glow')
label(box('base', 0, 0.2, 0, 38, 2, 14, 'sand', { line: false }), 'bottom', 0, 2, 38, 10, '20 TABS', 6)
cyl('tablet-1', 52, -5, 24, 32, 10, 'glow')
cyl('tablet-2', 30, -5, 52, 32, 10, 'glow')
box('score-1', 52, -10.5, 24, 24, 1.5, 3, 'rust', { line: false })
box('score-2', 30, -10.5, 52, 24, 1.5, 3, 'rust', { rotate: [0, 40, 0], line: false })

export default { name: 'Vitamin C tablets', parts }
