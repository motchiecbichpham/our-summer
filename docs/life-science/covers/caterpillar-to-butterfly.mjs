// Cover: From caterpillar to butterfly. Four stages on badges round an oval, joined by arrows going clockwise:
// egg on a leaf (top), caterpillar (right), chrysalis (bottom), butterfly (left).
import { FRONT, bar, chevron, circle, eye, rect } from './shapes.mjs'

const RX = 340
const RY = 205
const BADGE = 200
const at = (deg) => [RX * Math.cos((deg * Math.PI) / 180), RY * Math.sin((deg * Math.PI) / 180)]

// The path between stages: short bars along the oval and a chevron at each midpoint, clockwise.
const path = [-45, 45, 135, 225].flatMap((mid, i) => {
  const pts = [mid - 18, mid - 6, mid + 6, mid + 18].map(at)
  const [x, y] = at(mid + 18)
  const t = ((mid + 18) * Math.PI) / 180
  const angle = (Math.atan2(RY * Math.cos(t), -RX * Math.sin(t)) * 180) / Math.PI
  return [
    ...pts.slice(1).map(([x2, y2], k) => bar(`path-${i}-${k}`, pts[k][0], pts[k][1], x2, y2, 10, 'ink-2', 1, { line: false })),
    ...chevron(`arrow-${i}`, x, y, angle, 26, 10, 'ink-2', 2),
  ]
})

const badge = (id, [x, y], color) => circle(`${id}-badge`, x, y, BADGE, color, 2)
const leaf = (id, x, y, w, rz) => [
  rect(`${id}`, x, y, w, w * 0.45, 'green-3', 3, { rz }),
  bar(`${id}-vein`, x - w * 0.4, y, x + w * 0.4, y, 4, 'green-2', 4, { line: false }),
]

const [ex, ey] = at(-90)
const egg = [
  badge('egg', [ex, ey], 'mint'),
  ...leaf('egg-leaf', ex, ey + 34, 120, 0),
  circle('egg', ex, ey - 2, 44, 'amber', 5),
  circle('egg-shine', ex - 8, ey - 10, 12, 'raised', 6, { line: false }),
]

const [cx, cy] = at(0)
const caterpillar = [
  badge('caterpillar', [cx, cy], 'green'),
  ...leaf('caterpillar-leaf', cx, cy + 42, 140, 0),
  ...[-60, -30, 0, 30].map((dx, i) => circle(`seg-${i}`, cx + dx, cy + 6 - (i % 2) * 10, 42, i % 2 ? 'gold' : 'green-3', 5)),
  circle('cat-head', cx + 58, cy - 6, 48, 'green-3', 6),
  ...eye('cat-eye', cx + 66, cy - 14, 16, 7),
  bar('cat-antenna-1', cx + 52, cy - 26, cx + 44, cy - 50, 4, 'ink', 6, { line: false }),
  bar('cat-antenna-2', cx + 66, cy - 26, cx + 74, cy - 50, 4, 'ink', 6, { line: false }),
]

const [px, py] = at(90)
const chrysalis = [
  badge('chrysalis', [px, py], 'sand'),
  rect('twig', px, py - 62, 130, 14, 'wood', 3),
  rect('thread', px, py - 48, 4, 18, 'ink-2', 3, { line: false }),
  circle('chrysalis-top', px, py - 22, 40, 'green-2', 4),
  circle('chrysalis-mid', px, py + 8, 54, 'green-2', 5),
  circle('chrysalis-low', px, py + 40, 30, 'green-2', 4),
  ...[-12, 0, 12].map((dx, i) => circle(`chrysalis-dot-${i}`, px + dx, py - 6, 7, 'gold', 6, { line: false })),
]

const [bx, by] = at(180)
const wing = (id, x, y, d, color) => [circle(`${id}`, x, y, d, color, 4), circle(`${id}-spot`, x, y, d * 0.3, 'raised', 5)]
const butterfly = [
  badge('butterfly', [bx, by], 'violet'),
  ...wing('wing-ul', bx - 40, by - 26, 80, 'rust'),
  ...wing('wing-ur', bx + 40, by - 26, 80, 'rust'),
  ...wing('wing-ll', bx - 30, by + 30, 56, 'gold'),
  ...wing('wing-lr', bx + 30, by + 30, 56, 'gold'),
  rect('butterfly-body', bx, by + 4, 14, 90, 'ink-2', 6),
  circle('butterfly-head', bx, by - 46, 20, 'ink-2', 6),
  bar('butterfly-antenna-1', bx - 4, by - 52, bx - 22, by - 80, 4, 'ink', 6, { line: false }),
  bar('butterfly-antenna-2', bx + 4, by - 52, bx + 22, by - 80, 4, 'ink', 6, { line: false }),
]

// A flower in each corner, for the plants butterflies feed on.
const flower = (id, x, y) => [
  rect(`${id}-stem`, x, y + 50, 8, 90, 'green-2', 1),
  ...[0, 72, 144, 216, 288].map((a, k) =>
    circle(`${id}-petal-${k}`, x + 22 * Math.cos((a * Math.PI) / 180), y + 22 * Math.sin((a * Math.PI) / 180), 30, 'red', 2),
  ),
  circle(`${id}-centre`, x, y, 22, 'glow', 3),
]

export default {
  name: 'Caterpillar to butterfly',
  views: FRONT,
  shadow: false,
  parts: [
    circle('centre-plant', 0, 0, 200, 'mint', 0, { line: false }),
    ...leaf('centre-leaf', 0, 0, 160, 30),
    ...path,
    ...egg,
    ...caterpillar,
    ...chrysalis,
    ...butterfly,
    ...flower('flower-tl', -560, -260),
    ...flower('flower-tr', 560, -260),
    ...flower('flower-bl', -560, 200),
    ...flower('flower-br', 560, 200),
  ],
}
