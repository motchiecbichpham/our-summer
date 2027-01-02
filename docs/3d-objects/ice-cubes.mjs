// A small pile of ice cubes in a puddle.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, label } = builder()

cyl('puddle', 2, -1, 6, 150, 2, 'liquid', 'y', { line: false })
const cubes = [[-34, -23, 0, 10], [22, -23, -14, -14], [30, -23, 36, 24], [-4, -64, 4, 30]]
cubes.forEach(([x, y, z, turn], i) => {
  const c = box(`cube-${i}`, x, y, z, 44, 42, 44, i % 2 ? 'blue' : 'liquid', { rotate: [0, turn, 0] })
  for (const face of ['front', 'back', 'left', 'right', 'top']) rect(c, face, 6, 6, 8, 20, 'raised', 1.5, false)
  rect(c, 'top', 12, 12, 22, 22, 'raised', 1, false)
  rect(c, 'bottom', 10, 10, 24, 24, 'raised', 1, false)
})
label(box('mark', 0, 0.2, 0, 30, 2, 14, 'raised', { line: false }), 'bottom', 0, 2, 30, 10, '0 C', 8)

export default { name: 'Ice cubes', parts }
