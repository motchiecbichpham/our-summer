// A raw egg without its shell: a soft see-through egg on a saucer, with the yolk showing.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, label } = builder()

cyl('saucer-foot', 0, -2, 0, 60, 4, 'glass')
cyl('saucer', 0, -7, 0, 112, 6, 'raised')
cyl('saucer-ring', 0, -10.6, 0, 92, 1.2, 'line-strong')
const N = 16, H = 92
for (let i = 0; i < N; i++) {
  const t = (i + 0.5) / N
  const wide = 74 * Math.sqrt(Math.max(0.03, 1 - ((t - 0.44) / 0.57) ** 2))
  cyl(`egg-${i}`, 0, -10 - t * H, 0, wide, H / N + 0.4, 'amber', 'y', { line: i === 0 || i === N - 1 })
}
for (const [id, z] of [['front', 30], ['back', -30]]) {
  for (const [i, [dia, out]] of [[44, 28], [34, 32.5], [22, 35.5], [10, 37.5]].entries()) cyl(`yolk-${id}-${i}`, 0, -48, (z / 30) * (out - 5), dia, 10, 'glow', 'z', { line: i === 0 })
  box(`glint-${id}`, -18, -76, z * 0.82, 7, 14, 6, 'raised', { rotate: [0, 0, -20], line: false })
}
label(box('base', 0, 0.2, 0, 48, 2, 14, 'sand', { line: false }), 'bottom', 0, 2, 48, 10, 'NO SHELL', 6)

export default { name: 'Shell-less egg', parts }
