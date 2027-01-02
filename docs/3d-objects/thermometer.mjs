// A lab thermometer standing in a small foot, with a red column and a scale.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, label, screws } = builder()

const foot = box('foot', 0, -6, 0, 62, 12, 44, 'wood')
screws(foot, 'bottom', 62, 44, 5, 6)
label(foot, 'bottom', 0, 16, 62, 12, 'NO MERCURY', 7)
cyl('bulb', 0, -22, 0, 26, 24, 'error')
cyl('tube', 0, -114, 0, 20, 164, 'blue')
const scale = box('scale', 0, -116, 0, 34, 150, 8, 'raised')
for (const face of ['front', 'back']) {
  rect(scale, face, 15, 62, 4, 88, 'error', 2, false)
  for (let i = 0; i < 12; i++) rect(scale, face, 22, 14 + i * 11, i % 2 ? 5 : 9, 1.6, 'ink-2', 1, false)
  label(scale, face, 1, 4, 16, 9, 'C', 8)
  label(scale, face, 0, 30, 14, 8, '40', 6)
  label(scale, face, 0, 74, 14, 8, '20', 6)
  label(scale, face, 0, 118, 14, 8, '0', 6)
}
cyl('cap', 0, -200, 0, 22, 10, 'rust')
cyl('loop', 0, -209, 0, 10, 8, 'line-strong')

export default { name: 'Thermometer', parts }
