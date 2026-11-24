// A brown pharmacy bottle of 3% hydrogen peroxide with a white screw cap.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label, screws } = builder()

const body = box('body', 0, -60, 0, 66, 120, 42, 'rust')
// Front: white label with a blue band, name and strength.
rect(body, 'front', 4, 30, 58, 68, 'raised', 1.5)
rect(body, 'front', 4, 30, 58, 12, 'blue', 2)
label(body, 'front', 4, 31, 58, 10, 'PHARMACY', 6, 'ink-2')
label(body, 'front', 4, 46, 58, 14, 'HYDROGEN', 8)
label(body, 'front', 4, 60, 58, 14, 'PEROXIDE', 8)
label(body, 'front', 4, 76, 58, 14, '3% H2O2', 9, 'red-ink')
rect(body, 'front', 4, 92, 58, 3, 'blue', 2, false)
// Back: ingredient lines, warning plate, storage hint.
rect(body, 'back', 4, 30, 58, 68, 'raised', 1.5)
for (let i = 0; i < 4; i++) rect(body, 'back', 10, 38 + i * 8, i % 2 ? 30 : 46, 3, 'ink-2', 2, false)
label(body, 'back', 4, 72, 58, 10, 'KEEP DARK', 6)
rect(body, 'back', 8, 84, 50, 10, 'gold', 1.5)
label(body, 'back', 8, 85, 50, 8, 'NOT TO DRINK', 5)
// Sides: ribs and a volume mark.
for (const face of ['left', 'right']) {
  rect(body, face, 6, 30, 30, 68, 'amber', 1.5)
  for (let i = 0; i < 4; i++) rect(body, face, 10, 38 + i * 12, 22, 3, 'ink-2', 2, false)
  rect(body, face, 0, 110, 42, 3, 'line-strong', 1, false)
}
label(body, 'left', 6, 104, 30, 8, '250 ML', 5, 'ink-2')
// Bottom: moulded ring, code, seams.
disc(body, 'bottom', 13, 6, 40, 'line-strong', 1)
label(body, 'bottom', 0, 30, 66, 8, 'GLASS BROWN', 5, 'ink-2')
rect(body, 'bottom', 0, 40, 66, 2, 'line-strong', 1, false)

box('shoulder-1', 0, -126, 0, 54, 12, 34, 'rust')
box('shoulder-2', 0, -136, 0, 34, 10, 24, 'rust')
cyl('neck', 0, -145, 0, 20, 10, 'rust')
const cap = cyl('cap', 0, -156, 0, 28, 14, 'raised')
cyl('cap-ring-1', 0, -151, 0, 30, 3, 'line-strong')
cyl('cap-ring-2', 0, -157, 0, 30, 3, 'line-strong')
cyl('cap-top', 0, -164.5, 0, 22, 3, 'blue')

export default {
  name: 'Hydrogen peroxide 3%',
  parts,
  markers: [
    { name: 'OPENING', at: [-8, -166, 0], dir: '-y' },
    { name: 'LID', at: [8, -166, 0], dir: '-y', part: 'cap' },
  ],
}
