// A small brown dropper bottle of iodine solution.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, label } = builder()

const body = box('body', 0, -38, 0, 58, 76, 58, 'rust')
for (const face of ['front', 'back', 'left', 'right']) rect(body, face, 5, 14, 48, 50, 'raised', 1.5)
label(body, 'front', 5, 20, 48, 12, 'IODINE', 9)
label(body, 'front', 5, 34, 48, 10, 'I2', 9, 'red-ink')
rect(body, 'front', 9, 48, 40, 11, 'gold', 1.5)
label(body, 'front', 9, 49, 40, 9, 'STAINS', 7)
label(body, 'back', 5, 26, 48, 10, 'NOT TO', 7)
label(body, 'back', 5, 38, 48, 10, 'DRINK', 7)
for (const face of ['left', 'right']) for (let i = 0; i < 4; i++) rect(body, face, 12, 24 + i * 9, i % 2 ? 22 : 34, 3, 'ink-2', 2, false)
label(body, 'bottom', 0, 24, 58, 10, '30 ML', 8)
box('shoulder', 0, -81, 0, 42, 10, 42, 'rust')
cyl('collar', 0, -94, 0, 34, 18, 'ink-2')
for (const y of [-90, -98]) cyl(`grip${y}`, 0, y, 0, 36, 3, 'muted')
cyl('bulb', 0, -118, 0, 22, 32, 'tread')
cyl('bulb-top', 0, -136, 0, 15, 6, 'tread')

export default { name: 'Iodine solution', parts }
