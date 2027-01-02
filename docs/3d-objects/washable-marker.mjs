// A chunky washable marker lying beside its cap.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, label } = builder()

cyl('barrel', -12, -15, 0, 30, 120, 'raised', 'x')
cyl('end', -75, -15, 0, 26, 8, 'ink-2', 'x')
cyl('band', 38, -15, 0, 32, 16, 'ink-2', 'x')
cyl('collar', 54, -15, 0, 20, 16, 'line-strong', 'x')
cyl('nib', 67, -15, 0, 10, 12, 'ink', 'x')
// Thin plates on the round barrel, so every label sits in front of it.
label(box('label-top', -18, -30, 0, 74, 4, 16, 'amber'), 'top', 0, 3, 74, 11, 'WASHABLE', 9)
label(box('label-bottom', -18, -0.5, 0, 74, 3, 16, 'amber'), 'bottom', 0, 3, 74, 11, 'WATER INK', 8)
label(box('label-front', -18, -15, 15, 60, 14, 4, 'violet'), 'front', 0, 2, 60, 10, 'BLACK', 8)
label(box('label-back', -18, -15, -15, 60, 14, 4, 'violet'), 'back', 0, 2, 60, 10, 'BLACK', 8)
cyl('cap', 20, -16, 44, 32, 46, 'ink-2', 'x')
cyl('cap-open', 44, -16, 44, 24, 2, 'muted', 'x')
box('clip', 16, -34, 44, 36, 5, 8, 'line-strong')

export default { name: 'Washable marker', parts }
