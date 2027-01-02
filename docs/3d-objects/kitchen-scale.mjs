// A flat kitchen scale with a round plate and a digital display.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label } = builder()

const body = box('body', 0, -14, 0, 150, 22, 160, 'mint')
for (const [x, z] of [[-60, -64], [60, -64], [-60, 64], [60, 64]]) cyl(`foot${x}${z}`, x, -1.5, z, 16, 3, 'ink-2')
cyl('post', 0, -28, -16, 40, 8, 'muted')
cyl('plate', 0, -35, -16, 132, 7, 'raised')
cyl('plate-ring', 0, -39, -16, 112, 1.2, 'line-strong')
cyl('plate-top', 0, -40, -16, 106, 1.2, 'raised')
const panel = box('panel', 0, -26, 64, 120, 4, 26, 'ink-2')
rect(panel, 'top', 30, 4, 58, 18, 'green', 1.5)
label(panel, 'top', 30, 6, 58, 14, '0 G', 11)
disc(panel, 'top', 8, 6, 14, 'glow', 2)
disc(panel, 'top', 98, 6, 14, 'rust', 2)
label(body, 'front', 0, 5, 150, 12, 'KITCHEN SCALE', 9)
label(body, 'back', 0, 5, 150, 12, 'MAX 5 KG', 8)
for (const f of ['left', 'right']) rect(body, f, 30, 9, 100, 4, 'green-3', 1.5)
rect(body, 'bottom', 48, 54, 54, 44, 'green', 1.5)
label(body, 'bottom', 48, 70, 54, 12, '2 X AAA', 8)

export default { name: 'Kitchen scale', parts }
