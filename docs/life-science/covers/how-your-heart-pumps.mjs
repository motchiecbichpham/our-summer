// Cover: How your heart pumps. A smiling heart in the middle of a loop of tubes: red (oxygen-rich) blood leaves
// at the top and goes round to the body, blue (oxygen-poor) blood comes back into the heart. Flow arrows on the tubes.
import { FRONT, bar, chevron, circle, eye, rect } from './shapes.mjs'

const T = 40
const RED = 'error'
const BLUE = 'glass'

// The loop: red out of the top of the heart, round the right side to the body; blue back up the left side.
const tubes = [
  bar('red-up', 40, -120, 40, -270 - T / 2, T, RED, 1),
  bar('red-top', 40 - T / 2, -270, 420 + T / 2, -270, T, RED, 1),
  bar('red-right', 420, -270, 420, 250, T, RED, 1),
  bar('red-bottom', 420 + T / 2, 250, 100, 250, T, RED, 1),
  bar('blue-bottom', -100, 250, -420 - T / 2, 250, T, BLUE, 1),
  bar('blue-left', -420, 250, -420, -60 - T / 2, T, BLUE, 1),
  bar('blue-in', -420 - T / 2, -60, -150, -60, T, BLUE, 1),
]
const flow = [
  ...chevron('flow-top', 250, -270, 0, 18, 7, 'raised', 3),
  ...chevron('flow-right', 420, 0, 90, 18, 7, 'raised', 3),
  ...chevron('flow-bottom-red', 250, 250, 180, 18, 7, 'raised', 3),
  ...chevron('flow-bottom-blue', -250, 250, 180, 18, 7, 'raised', 3),
  ...chevron('flow-left', -420, 100, -90, 18, 7, 'raised', 3),
  ...chevron('flow-in', -280, -60, 0, 18, 7, 'raised', 3),
]

// The body the blood visits: a box of cells.
const body = [
  rect('body', 0, 250, 220, 120, 'sand', 2),
  ...[-60, -20, 20, 60].flatMap((x, i) => [circle(`cell-${i}`, x, 236 + (i % 2) * 28, 28, 'red', 3)]),
]

// The heart: two lobes and a turned square, with a face.
// Outlined shapes, then the same shapes a little smaller without lines on top, so only the outer edge is inked.
const heartShape = (id, z, inset, line) => [
  circle(`${id}-l`, -72, -50, 210 - inset, 'lava', z, { line }),
  circle(`${id}-r`, 72, -50, 210 - inset, 'lava', z, { line }),
  rect(`${id}-point`, 0, 30, 210 - inset, 210 - inset, 'lava', z, { rz: 45, line }),
]
const heart = [
  ...heartShape('heart', 4, 0, true),
  ...heartShape('heart-inner', 5, 4, false),
  circle('heart-shine', -110, -90, 40, 'red', 6, { line: false }),
  ...eye('heart-eye-l', -46, -30, 40, 6),
  ...eye('heart-eye-r', 46, -30, 40, 6),
  circle('heart-cheek-l', -90, 14, 34, 'red', 6, { line: false }),
  circle('heart-cheek-r', 90, 14, 34, 'red', 6, { line: false }),
  bar('smile-l', -34, 22, -10, 36, 9, 'ink', 7, { line: false }),
  bar('smile-m', -12, 36, 12, 36, 9, 'ink', 7, { line: false }),
  bar('smile-r', 10, 36, 34, 22, 9, 'ink', 7, { line: false }),
]

// A pulse line, top left.
const PULSE = [[-580, -230], [-500, -230], [-475, -280], [-445, -170], [-415, -250], [-395, -230], [-300, -230]]
const pulse = PULSE.slice(1).map(([x, y], i) => bar(`pulse-${i}`, PULSE[i][0], PULSE[i][1], x, y, 10, 'red-ink', 1, { line: false }))

export default {
  name: 'How your heart pumps',
  views: FRONT,
  shadow: false,
  parts: [...tubes, ...flow, ...body, ...heart, ...pulse],
}
