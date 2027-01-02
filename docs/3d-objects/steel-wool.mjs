// Three pads of fine steel wool, one on top of the others.
import { builder } from './kit/helpers.mjs'
const { parts, box, label } = builder()

const strands = (id, cx, cy, cz) => {
  box(id, cx, cy, cz, 74, 28, 50, 'muted')
  for (let i = 0; i < 9; i++) {
    const k = i - 4
    box(`${id}-t${i}`, cx + k * 2, cy - 15, cz + k * 5.5, 72, 4, 4, i % 2 ? 'line-strong' : 'ink-2', { rotate: [0, k * 7, 0], line: false })
    box(`${id}-f${i}`, cx + k * 3, cy + k * 2.8, cz + 26, 60, 3, 4, i % 2 ? 'line-strong' : 'ink-2', { rotate: [0, 0, k * 6], line: false })
    box(`${id}-b${i}`, cx - k * 3, cy + k * 2.8, cz - 26, 60, 3, 4, i % 2 ? 'line-strong' : 'ink-2', { rotate: [0, 0, -k * 6], line: false })
  }
}
strands('pad-a', -42, -15, 0)
strands('pad-b', 42, -15, 4)
strands('pad-c', 0, -45, 2)
const tag = box('tag', 0, -1, 0, 60, 2.4, 26, 'raised')
label(tag, 'bottom', 0, 7, 60, 12, 'IRON - FE', 8)

export default { name: 'Steel wool', parts }
