// A clothes iron: a steel sole plate, a stepped body, a dial and a handle.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label } = builder()

const sole = box('sole', -8, -5, 0, 150, 10, 76, 'line-strong')
for (let i = 0; i < 5; i++) for (const z of [18, 50]) disc(sole, 'bottom', 18 + i * 26, z, 7, 'ink-2', 1)
label(sole, 'bottom', 30, 32, 90, 12, 'HOT PLATE', 9, 'red-ink')
box('nose', 74, -5, 0, 36, 10, 46, 'line-strong')
box('nose-tip', 97, -5, 0, 16, 10, 22, 'line-strong')
const body = box('body', -12, -30, 0, 138, 40, 66, 'blue')
box('body-nose', 62, -26, 0, 30, 32, 38, 'blue')
for (const face of ['front', 'back']) rect(body, face, 10, 26, 118, 5, 'glass', 1.5)
label(body, 'front', 20, 8, 96, 14, 'ADULTS ONLY', 9, 'red-ink')
label(body, 'back', 20, 8, 96, 14, 'IRON', 10)
box('post-front', 34, -66, 0, 18, 36, 26, 'ink-2')
box('post-back', -62, -66, 0, 18, 36, 26, 'ink-2')
box('handle', -14, -90, 0, 124, 18, 28, 'ink-2')
cyl('dial', -12, -54, 0, 38, 10, 'rust')
box('dial-mark', -12, -60, 10, 4, 3, 12, 'raised')
cyl('cord', -94, -84, 0, 10, 40, 'tread', 'x')
box('light', 38, -52, 14, 8, 6, 6, 'error')

export default { name: 'Clothes iron', parts }
