// A coil of bare copper wire with one loose end.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, label } = builder()

const R = 42
for (let layer = 0; layer < 4; layer++) for (let i = 0; i < 20; i++) {
  const a = (i * Math.PI) / 10
  box(`coil-${layer}-${i}`, Math.cos(a) * R, -6 - layer * 9, Math.sin(a) * R, 15, 8, 8, layer % 2 ? 'rust' : 'gold', { rotate: [0, 90 - (a * 180) / Math.PI, 0], line: i % 5 === 0 })
}
cyl('end', 74, -6, 30, 8, 72, 'rust', 'x')
cyl('end-tip', 111, -6, 30, 6, 3, 'ink-2', 'x')
const tie = box('tie', -R, -20, 0, 20, 42, 16, 'raised')
label(tie, 'left', 0, 14, 16, 12, 'CU', 9)
label(tie, 'top', 0, 3, 20, 10, 'CU', 7)
label(tie, 'bottom', 0, 3, 20, 10, '1 MM', 6)

export default { name: 'Copper wire', parts }
