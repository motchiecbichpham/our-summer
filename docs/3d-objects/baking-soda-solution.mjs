// A clear squeeze bottle with a drip tip: baking soda dissolved in water.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, label } = builder()

const body = box('body', 0, -46, 0, 56, 92, 44, 'blue')
box('fill', 0, -36, 0, 57, 68, 45, 'liquid')
const tag = box('tag', 0, -46, 23, 48, 46, 3, 'raised')
label(tag, 'front', 0, 4, 48, 11, 'BAKING', 8)
label(tag, 'front', 0, 16, 48, 11, 'SODA', 8)
label(tag, 'front', 0, 30, 48, 11, '+ WATER', 7, 'muted')
const back = box('back-tag', 0, -46, -23, 48, 46, 3, 'amber')
label(back, 'back', 0, 8, 48, 11, '1 TBSP', 7)
label(back, 'back', 0, 22, 48, 11, 'IN 200 ML', 6)
for (const x of [-29, 29]) for (let i = 0; i < 4; i++) box(`mark${x}-${i}`, x, -22 - i * 16, 0, 3, 2.5, i % 2 ? 14 : 24, 'ink-2', { line: false })
rect(body, 'bottom', 8, 8, 40, 28, 'line-strong', 1)
label(body, 'bottom', 0, 17, 56, 10, 'BASE', 8)
cyl('neck', 0, -96, 0, 28, 10, 'line-strong')
cyl('cap', 0, -106, 0, 34, 12, 'green-3')
cyl('nozzle', 0, -120, 0, 16, 18, 'green-3')
cyl('nozzle-tip', 0, -134, 0, 8, 12, 'green-2')

export default { name: 'Baking soda solution', parts }
