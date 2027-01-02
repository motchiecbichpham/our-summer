// A deflated balloon lying flat: a soft bulb, a long neck and a rolled ring.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, label } = builder()

const N = 20
for (let i = 0; i < N; i++) {
  const t = (i + 0.5) / N
  cyl(`bulb-${i}`, -58 + t * 92, -22, 0, 52 * Math.sqrt(Math.max(0.1, 1 - ((t - 0.45) / (t < 0.45 ? 0.455 : 0.62)) ** 2)), 92 / N + 0.4, 'error', 'x', { line: i === 0 || i === N - 1 })
}
cyl('neck', 54, -22, 0, 20, 44, 'error', 'x')
cyl('ring', 78, -22, 0, 30, 6, 'rust', 'x')
cyl('mouth', 82, -22, 0, 18, 2, 'ink-2', 'x')
const shine = box('shine', -24, -46, 10, 26, 3, 7, 'raised', { rotate: [20, 0, 4], line: false })
rect(shine, 'top', 4, 2, 14, 3, 'red', 1, false)
box('foot', -16, -1.5, 0, 50, 3, 20, 'rust', { line: false })
label(box('mark', -16, -0.6, 0, 40, 2, 14, 'raised', { line: false }), 'bottom', 0, 2, 40, 10, 'LATEX', 7)

export default { name: 'Balloon', parts }
