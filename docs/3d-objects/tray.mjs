// The lab tray: a flat blue plastic tray with a raised lip all round and finger notches in the short ends.
// Same proportions as the bench tray in client/src/three/lab/items.ts (330 x 240, floor 8, lips 14 high, 8 thick).
import { builder } from './kit/helpers.mjs'
const { parts, box, rect, label } = builder()

const W = 330, D = 240, FLOOR = 8, LIP = 14, T = 8, TOP = 4 + LIP // lips run from y 4 up to 18
const inner = D / 2 - T // 112
const NOTCH = 40 // half-length of the finger notch in each short lip

// Floor with a moulded bottom.
const floor = box('floor', 0, -FLOOR / 2, 0, W, FLOOR, D, 'blue')
// Non-slip ribs across the floor, printed flat so the surface stays clean.
for (let i = 0; i < 7; i++) rect(floor, 'top', 60 + i * 35, 40, 5, D - 80, 'raised', 1, false)
// Bottom: raised footprint ring, cross ribs and a name plate.
rect(floor, 'bottom', 14, 14, W - 28, D - 28, 'line-strong', 1, true)
rect(floor, 'bottom', 24, 24, W - 48, D - 48, 'blue', 1, false)
rect(floor, 'bottom', W / 2 - 3, 24, 6, D - 48, 'line-strong', 1, false)
rect(floor, 'bottom', 24, D / 2 - 3, W - 48, 6, 'line-strong', 1, false)
label(floor, 'bottom', W / 2 - 40, D / 2 + 10, 80, 12, 'TRAY', 9, 'ink')
label(floor, 'bottom', W / 2 - 40, D / 2 + 24, 80, 10, 'PP 5', 7, 'ink')

// Long lips (front and back), full width.
const front = box('lip-front', 0, -(4 + LIP / 2), D / 2 - T / 2, W, LIP, T, 'blue')
const back = box('lip-back', 0, -(4 + LIP / 2), -D / 2 + T / 2, W, LIP, T, 'blue')
label(front, 'front', W / 2 - 30, 3, 60, 8, 'LAB TRAY', 7, 'ink-2')
rect(back, 'back', 30, 4, W - 60, 2, 'ink-2', 1, false)
rect(back, 'back', 30, 9, W - 60, 2, 'ink-2', 1, false)
screwsOn(back)
function screwsOn(p) {
  for (const x of [14, W - 20]) p.decals.push({ face: 'back', disc: [x, 4, 6], color: 'line-strong', depth: 1, line: false })
}

// Short lips (left and right): two full-height posts and a low bridge in the middle, a finger notch.
for (const s of [-1, 1]) {
  const x = s * (W / 2 - T / 2)
  const len = inner - NOTCH + 2
  for (const z of [-1, 1]) box(`lip-end-${s}-${z}`, x, -(4 + LIP / 2), z * (NOTCH + len / 2 - 1), T, LIP, len, 'blue')
  box(`lip-bridge-${s}`, x, -(4 + 5 / 2), 0, T, 5, NOTCH * 2 + 2, 'blue')
  // Dark grip recess printed on the notch.
  const side = s > 0 ? 'right' : 'left'
  parts[parts.length - 1].decals.push({ face: side, rect: [2, 0, NOTCH * 2 - 4, 3], color: 'ink-2', depth: 1, line: false })
}

export default {
  name: 'Tray',
  parts,
  markers: [{ name: 'OPENING', at: [0, -FLOOR, 0], dir: '-y' }],
}
