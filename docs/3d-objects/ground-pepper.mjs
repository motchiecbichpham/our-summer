// A pepper shaker with a sieve top and a few specks on the table.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, disc, label } = builder()

const body = box('body', 0, -55, 0, 62, 110, 62, 'raised')
for (const face of ['front', 'back', 'left', 'right']) rect(body, face, 6, 62, 50, 42, 'ink-2', 1.5)
rect(body, 'front', 4, 20, 54, 30, 'amber', 2)
label(body, 'front', 4, 27, 54, 14, 'PEPPER', 10)
label(body, 'back', 4, 24, 54, 12, 'GROUND', 8)
disc(body, 'bottom', 11, 11, 40, 'line-strong', 1)
label(body, 'bottom', 0, 26, 62, 10, '50 G', 7)
cyl('neck', 0, -114, 0, 56, 8, 'line-strong')
cyl('cap', 0, -128, 0, 62, 22, 'rust')
cyl('cap-top', 0, -141, 0, 50, 5, 'raised')
for (const [i, x, z] of [[0, 0, 0], [1, 13, 0], [2, -13, 0], [3, 0, 13], [4, 0, -13]]) cyl(`hole-${i}`, x, -144, z, 6, 2, 'ink-2', 'y', { line: false })
for (const [i, x, z] of [[0, 46, 26], [1, 56, 38], [2, 40, 44], [3, 62, 20], [4, 52, 52]]) box(`speck-${i}`, x, -2, z, 5, 4, 5, 'ink-2')

export default { name: 'Ground pepper', parts }
