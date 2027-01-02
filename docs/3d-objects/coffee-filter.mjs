// A flattened round coffee filter with pleats around the edge.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, label } = builder()

const R = 100
cyl('disc', 0, -2, 0, 2 * R, 4, 'raised')
cyl('underside', 0, -0.4, 0, 120, 1, 'sand', 'y', { line: false })
for (let i = 0; i < 36; i++) {
  const a = (i * Math.PI) / 18
  box(`pleat-${i}`, Math.cos(a) * (R - 14), -7, Math.sin(a) * (R - 14), 34, 7, 8, i % 2 ? 'raised' : 'sand', { rotate: [0, (-a * 180) / Math.PI, 0], line: i % 2 === 0 })
}
cyl('floor-ring', 0, -4.5, 0, 144, 1, 'line-strong')
cyl('floor', 0, -5.2, 0, 138, 1, 'raised')
const tag = box('tag', 0, 0.4, 0, 70, 1.6, 30, 'amber', { line: false })
label(tag, 'bottom', 0, 4, 70, 12, 'FILTER', 9)
label(tag, 'bottom', 0, 17, 70, 9, 'NO. 4', 7)

export default { name: 'Coffee filter', parts, markers: [{ name: 'OPENING', at: [0, -6, 0], dir: '-y' }] }
