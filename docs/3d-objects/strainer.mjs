// A kitchen strainer: a round mesh bowl, a steel rim and a long handle.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label } = builder()

const H = 60, STEPS = 10
for (let i = 0; i < STEPS; i++) cyl(`mesh-${i}`, 0, -(i + 0.5) * (H / STEPS), 0, 52 + 60 * Math.sqrt((i + 0.5) / STEPS), H / STEPS + 0.4, i % 2 ? 'line-strong' : 'blue', 'y', { line: false })
cyl('base', 0, -1, 0, 50, 2, 'muted')
cyl('rim', 0, -H - 2, 0, 122, 7, 'line-strong')
cyl('mouth', 0, -H - 6, 0, 108, 2, 'muted')
cyl('inside', 0, -H - 7.4, 0, 96, 1, 'blue', 'y', { line: false })
for (let i = -3; i <= 3; i++) {
  const w = 2 * Math.sqrt(46 ** 2 - (i * 13) ** 2)
  box(`wire-x-${i}`, 0, -H - 8.4, i * 13, w, 1.4, 1.6, 'muted', { line: false })
  box(`wire-z-${i}`, i * 13, -H - 8.4, 0, 1.6, 1.4, w, 'muted', { line: false })
}
const handle = box('handle', 112, -H - 2, 0, 108, 9, 18, 'green-3')
rect(handle, 'top', 16, 6, 70, 6, 'green', 1.5, false)
label(handle, 'bottom', 10, 4, 88, 10, 'STRAINER', 7)
disc(handle, 'top', 93, 5, 8, 'ink-2', 1)
box('hook', -66, -H - 2, 0, 16, 6, 24, 'line-strong')

export default { name: 'Strainer', parts }
