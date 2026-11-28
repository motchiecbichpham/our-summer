// Cover: How a seed grows. Four pots in a row (seed, sprout, seedling, young plant) under a sun, and a watering can.
import { FRONT, bar, chevron, circle, cloud, rect, sun } from './shapes.mjs'

const POTS = [-380, -140, 100, 340]
const RIM_Y = 150
const SOIL_Y = RIM_Y - 16

function pot(i, x) {
  return [
    rect(`pot-${i}-body`, x, RIM_Y + 70, 120, 120, 'rust', 3),
    rect(`pot-${i}-band`, x, RIM_Y + 70, 120, 14, 'lava', 4, { line: false }),
    rect(`pot-${i}-rim`, x, RIM_Y, 150, 30, 'rust', 5),
    rect(`pot-${i}-soil`, x, SOIL_Y, 132, 10, 'tread', 2),
  ]
}

const leafPair = (id, x, y, w, h, tilt, z = 3) => [
  rect(`${id}-l`, x - w / 2 + 4, y - w * 0.18, w, h, 'green-3', z, { rz: -tilt }),
  rect(`${id}-r`, x + w / 2 - 4, y - w * 0.18, w, h, 'green-3', z, { rz: tilt }),
]

const stem = (id, x, top, w = 10) => rect(id, x, (top + SOIL_Y) / 2, w, SOIL_Y - top, 'green-2', 2)

const [p1, p2, p3, p4] = POTS
const plants = [
  // 1. the seed on the soil
  circle('seed-1', p1, SOIL_Y - 14, 34, 'wood', 6),
  circle('seed-1-shine', p1 - 6, SOIL_Y - 20, 10, 'sand', 7, { line: false }),
  // 2. the sprout: a hook coming out of the seed
  circle('seed-2', p2 - 14, SOIL_Y - 10, 26, 'wood', 6),
  stem('sprout-2', p2, SOIL_Y - 46, 9),
  ...leafPair('sprout-2-leaf', p2, SOIL_Y - 50, 24, 12, 25),
  // 3. the seedling
  stem('stem-3', p3, SOIL_Y - 110),
  ...leafPair('leaf-3', p3, SOIL_Y - 104, 52, 22, 22),
  // 4. the young plant
  stem('stem-4', p4, SOIL_Y - 230, 12),
  ...leafPair('leaf-4a', p4, SOIL_Y - 70, 66, 26, 20),
  ...leafPair('leaf-4b', p4, SOIL_Y - 140, 60, 24, 24),
  ...leafPair('leaf-4c', p4, SOIL_Y - 200, 48, 20, 28),
  circle('bud-4', p4, SOIL_Y - 234, 26, 'green-3', 4),
]

// Growth arrows between the pots.
const arrows = POTS.slice(0, 3).flatMap((x, i) => chevron(`grow-${i}`, x + 132, RIM_Y + 70, 0, 22, 9, 'ink-2', 6))

// Watering can, pouring toward the young plant.
const can = [
  rect('can-body', 570, 70, 120, 100, 'glass', 5),
  rect('can-band', 570, 70, 120, 16, 'blue', 6, { line: false }),
  bar('can-handle-left', 536, 26, 536, -16, 14, 'ink-2', 4),
  bar('can-handle-top', 529, -16, 611, -16, 14, 'ink-2', 4),
  bar('can-handle-right', 604, -16, 604, 26, 14, 'ink-2', 4),
  bar('can-spout', 520, 54, 452, 0, 16, 'glass', 4),
  rect('can-rose', 446, -6, 26, 32, 'glass', 6, { rz: -38 }),
  circle('drop-1', 426, 26, 14, 'liquid', 6),
  circle('drop-2', 414, 58, 12, 'liquid', 6),
  circle('drop-3', 430, 86, 12, 'liquid', 6),
]

export default {
  name: 'How a seed grows',
  views: FRONT,
  shadow: false,
  parts: [
    rect('sky', 0, -60, 1280, 600, 'blue', 0, { line: false }),
    rect('ground', 0, 300, 1280, 160, 'mat', 1),
    rect('ground-edge', 0, 224, 1280, 10, 'green-3', 2, { line: false }),
    ...sun('sun', -500, -220, 120),
    ...cloud('cloud-1', 160, -250, 1),
    ...cloud('cloud-2', 470, -190, 0.7),
    ...POTS.flatMap((x, i) => pot(i + 1, x)),
    ...plants,
    ...arrows,
    ...can,
  ],
}
