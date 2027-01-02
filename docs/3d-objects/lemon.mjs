// A whole lemon with two slots cut for the electrodes.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, label } = builder()

const N = 22, L = 130, R = 46
for (let i = 0; i < N; i++) {
  const x = -L / 2 + (L / N) * (i + 0.5)
  cyl(`flesh-${i}`, x, -R, 0, 2 * R * Math.sqrt(1 - ((2 * x) / (L + 2)) ** 2 * 0.97), L / N + 0.4, 'glow', 'x', { line: i === 0 || i === N - 1 })
}
cyl('tip', 68, -R, 0, 20, 16, 'glow', 'x')
cyl('tip-end', 79, -R, 0, 9, 6, 'gold', 'x')
cyl('stalk', -69, -R, 0, 16, 10, 'green-3', 'x')
const leaf = box('leaf', -74, -R - 12, 0, 30, 5, 18, 'green-3', { rotate: [0, 0, -25] })
rect(leaf, 'top', 2, 8, 26, 2, 'green', 1, false)
for (const [i, x] of [[0, -24], [1, 24]]) box(`slot-${i}`, x, -2 * R + 3, 0, 4, 5, 22, 'ink-2')
const sticker = box('sticker', 0, -R, R - 1, 26, 16, 4, 'raised')
label(sticker, 'front', 0, 3, 26, 10, 'ACID', 7)
const under = box('under', 0, -1, 0, 30, 2, 20, 'gold', { line: false })
label(under, 'bottom', 0, 5, 30, 10, 'LEMON', 7)

export default { name: 'Lemon', parts }
