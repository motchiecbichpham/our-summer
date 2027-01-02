// An open box of raisins with a few spilled in front.
import { builder } from './kit/helpers.mjs'
const { parts, box, rect, disc, label } = builder()

const carton = box('carton', 0, -52, 0, 84, 104, 42, 'red')
rect(carton, 'front', 0, 0, 84, 24, 'gold', 1.5)
label(carton, 'front', 0, 6, 84, 13, 'RAISINS', 11)
disc(carton, 'front', 17, 36, 50, 'glow', 2)
for (const [x, y] of [[26, 46], [44, 44], [34, 62], [50, 62]]) disc(carton, 'front', x, y, 13, 'red-ink', 3)
rect(carton, 'back', 10, 20, 64, 62, 'raised', 1.5)
for (let i = 0; i < 4; i++) rect(carton, 'back', 18, 32 + i * 10, i % 2 ? 30 : 46, 3, 'ink-2', 2, false)
for (const face of ['left', 'right']) label(carton, face, 0, 46, 42, 12, 'DRIED', 8)
rect(carton, 'top', 5, 5, 74, 32, 'ink-2', 1.5)
label(carton, 'bottom', 0, 15, 84, 12, '100 G', 8)
for (let i = 0; i < 5; i++) box(`inside-${i}`, -28 + i * 14, -106, i % 2 ? -5 : 6, 15, 10, 13, 'red-ink', { rotate: [0, i * 30, 12] })
for (const [i, x, z] of [[0, -28, 42], [1, 4, 50], [2, 32, 40]]) {
  box(`raisin-${i}`, x, -6, z, 18, 12, 13, 'red-ink', { rotate: [0, 25 * i, 0] })
  box(`wrinkle-${i}`, x, -13, z, 10, 3, 4, 'ink-2', { rotate: [0, 25 * i, 0], line: false })
}

export default { name: 'Raisins', parts }
