// Cover: Where animals live. Three framed habitats side by side: a forest with a fox, a pond with a frog,
// and a desert with a camel.
import { FRONT, bar, circle, eye, rect, sun } from './shapes.mjs'

const PANEL_W = 390
const PANEL_H = 560
const TOP = -PANEL_H / 2
const BOTTOM = PANEL_H / 2

const panel = (id, x, sky, ground, groundH) => [
  rect(`${id}-sky`, x, 0, PANEL_W, PANEL_H, sky, 0),
  rect(`${id}-ground`, x, BOTTOM - groundH / 2, PANEL_W, groundH, ground, 1),
]

// Forest (left)
const F = -410
const tree = (id, x, s) => [
  rect(`${id}-trunk`, x, 120 - 60 * s, 30 * s, 160 * s, 'wood', 2),
  circle(`${id}-crown-a`, x, 40 - 150 * s, 150 * s, 'green-3', 3),
  circle(`${id}-crown-b`, x - 50 * s, 60 - 110 * s, 110 * s, 'green-2', 3),
  circle(`${id}-crown-c`, x + 50 * s, 60 - 110 * s, 110 * s, 'green-2', 3),
]
const fox = [
  bar('fox-tail', F + 20, 156, F + 110, 118, 34, 'rust', 4),
  circle('fox-tail-tip', F + 116, 114, 34, 'raised', 5),
  rect('fox-body', F - 20, 160, 130, 56, 'rust', 6),
  rect('fox-chest', F - 70, 170, 34, 40, 'raised', 7, { line: false }),
  ...[-70, -40, 10, 40].map((dx, i) => rect(`fox-leg-${i}`, F + dx, 206, 14, 40, 'ink-2', 5)),
  rect('fox-ear-l', F - 112, 84, 26, 26, 'rust', 6, { rz: 45 }),
  rect('fox-ear-r', F - 72, 84, 26, 26, 'rust', 6, { rz: 45 }),
  rect('fox-head', F - 92, 118, 70, 56, 'rust', 7),
  rect('fox-snout', F - 136, 132, 34, 24, 'raised', 8),
  circle('fox-nose', F - 152, 128, 12, 'ink', 9, { line: false }),
  ...eye('fox-eye', F - 100, 108, 16, 8),
]

// Pond (middle)
const P = 0
const pond = [
  rect('pond-water', P, 170, 330, 120, 'liquid', 2),
  rect('pond-shine-1', P - 80, 150, 70, 8, 'raised', 3, { line: false }),
  rect('pond-shine-2', P + 100, 200, 50, 8, 'raised', 3, { line: false }),
  ...[-150, -128, 140].map((dx, i) => rect(`reed-${i}`, P + dx, 30, 10, 220 - i * 30, 'green-3', 1)),
  ...[-150, -128, 140].map((dx, i) => rect(`cattail-${i}`, P + dx, -70 + i * 15, 18, 54, 'wood', 2)),
  circle('lily-pad', P + 10, 168, 150, 'green-2', 3),
  circle('frog-body', P + 10, 128, 100, 'green-3', 4),
  circle('frog-belly', P + 10, 146, 56, 'green', 5, { line: false }),
  rect('frog-leg-l', P - 40, 168, 44, 20, 'green-3', 5),
  rect('frog-leg-r', P + 60, 168, 44, 20, 'green-3', 5),
  ...eye('frog-eye-l', P - 18, 76, 34, 5),
  ...eye('frog-eye-r', P + 38, 76, 34, 5),
  rect('frog-smile', P + 10, 118, 40, 6, 'ink-2', 6, { line: false }),
  circle('fly', P + 110, -60, 14, 'ink-2', 3),
  rect('fly-wing', P + 110, -72, 20, 10, 'raised', 4),
]

// Desert (right)
const D = 410
const cactus = (id, x, y) => [
  rect(`${id}-trunk`, x, y, 34, 150, 'green-3', 2),
  rect(`${id}-arm`, x - 30, y - 10, 34, 18, 'green-3', 2),
  rect(`${id}-arm-up`, x - 40, y - 34, 18, 60, 'green-3', 2),
]
const camel = [
  ...[-50, -20, 30, 60].map((dx, i) => rect(`camel-leg-${i}`, D + dx, 196, 16, 90, 'wood', 3)),
  rect('camel-body', D + 5, 130, 150, 64, 'wood', 4),
  circle('camel-hump', D + 5, 100, 90, 'wood', 3),
  bar('camel-neck', D - 60, 120, D - 100, 50, 28, 'wood', 5),
  rect('camel-head', D - 116, 46, 58, 30, 'wood', 6),
  ...eye('camel-eye', D - 108, 40, 12, 7),
  bar('camel-tail', D + 80, 116, D + 90, 150, 8, 'ink-2', 3),
]

export default {
  name: 'Where animals live',
  views: FRONT,
  shadow: false,
  parts: [
    ...panel('forest', F, 'mint', 'mat', 110),
    ...tree('tree-1', F + 110, 1),
    ...tree('tree-2', F - 130, 0.75),
    ...fox,
    ...panel('pond', P, 'blue', 'green-2', 150),
    ...pond,
    ...panel('desert', D, 'amber', 'sand', 130),
    ...sun('desert-sun', D + 110, -180, 80),
    rect('dune', D + 40, 168, 300, 40, 'sand', 1, { rz: 6, line: false }),
    ...cactus('cactus', D + 130, 150),
    ...camel,
  ],
}
