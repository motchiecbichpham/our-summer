// A 250 mL glass reagent bottle of dilute (1 M) hydrochloric acid with a screw cap, as on a school lab bench.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label } = builder()

const body = box('body', 0, -65, 0, 72, 130, 72, 'blue')
// Front: white reagent label with a mint band, name, formula and strength.
rect(body, 'front', 6, 30, 60, 74, 'raised', 1.5)
rect(body, 'front', 6, 30, 60, 12, 'mint', 2)
label(body, 'front', 6, 31, 60, 10, 'LAB REAGENT', 5, 'ink-2')
label(body, 'front', 6, 46, 60, 12, 'DILUTE', 8)
label(body, 'front', 6, 58, 60, 12, 'HYDROCHLORIC', 6)
label(body, 'front', 6, 70, 60, 12, 'ACID', 8)
label(body, 'front', 6, 86, 60, 12, '1 M HCL', 9, 'red-ink')
// Liquid line seen through the glass.
rect(body, 'front', 0, 14, 72, 2, 'glass', 1, false)
// Back: text lines, eye-protection plate, label code.
rect(body, 'back', 6, 30, 60, 74, 'raised', 1.5)
for (let i = 0; i < 4; i++) rect(body, 'back', 12, 38 + i * 8, i % 2 ? 32 : 48, 3, 'ink-2', 2, false)
rect(body, 'back', 10, 74, 52, 12, 'gold', 1.5)
label(body, 'back', 10, 76, 52, 8, 'WEAR GOGGLES', 5)
label(body, 'back', 6, 90, 60, 10, 'HCL 3.6%', 5, 'ink-2')
// Sides: liquid line, volume marks.
for (const face of ['left', 'right']) {
  rect(body, face, 0, 14, 72, 2, 'glass', 1, false)
  rect(body, face, 10, 30, 52, 74, 'raised', 1.5)
  for (let i = 0; i < 4; i++) rect(body, face, 16, 40 + i * 14, i % 2 ? 14 : 24, 3, 'ink-2', 2, false)
  rect(body, face, 0, 120, 72, 3, 'line-strong', 1, false)
}
label(body, 'left', 10, 96, 52, 8, '250 ML', 5, 'ink-2')
label(body, 'right', 10, 96, 52, 8, 'ACID', 5, 'ink-2')
// Bottom: moulded ring and glass code.
disc(body, 'bottom', 16, 16, 40, 'line-strong', 1)
label(body, 'bottom', 0, 60, 72, 8, 'GLASS', 5, 'ink-2')

box('shoulder-1', 0, -138, 0, 58, 16, 58, 'blue')
box('shoulder-2', 0, -152, 0, 38, 12, 38, 'blue')
cyl('neck', 0, -165, 0, 26, 16, 'blue')
cyl('cap', 0, -179, 0, 34, 16, 'green-3')
cyl('cap-ring-1', 0, -174, 0, 36, 3, 'line-strong')
cyl('cap-ring-2', 0, -181, 0, 36, 3, 'line-strong')
cyl('cap-top', 0, -188.5, 0, 26, 3, 'green-2')

export default {
  name: 'Dilute hydrochloric acid (1 M)',
  parts,
  markers: [
    { name: 'OPENING', at: [-9, -190, 0], dir: '-y' },
    { name: 'LID', at: [9, -190, 0], dir: '-y', part: 'cap' },
  ],
}
