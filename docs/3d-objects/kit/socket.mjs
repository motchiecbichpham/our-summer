// Active copy of the archived ../_socket.mjs (unchanged code, imports point at ./kit). Used by the backfilled specs.
// Through-hole parts (LEDs, buttons, sensors on legs) plugged into a small black header socket. y is down; floor y = 0.
import { builder } from './helpers.mjs'

export function socketKit() {
  const k = builder()
  const socket = ({ w = 80, d = 40, h = 14, holes = [], front, back, bottom = 'HEADER' }) => {
    const b = k.box('socket', 0, -h / 2, 0, w, h, d, 'tread')
    for (const [x, z] of holes) k.disc(b, 'top', x + w / 2 - 3, z + d / 2 - 3, 6, 'ink', 1, false)
    if (front) k.label(b, 'front', 0, h / 2 - 5, w, 10, front, 6, 'muted')
    if (back) k.label(b, 'back', 0, h / 2 - 5, w, 10, back, 6, 'muted')
    for (const face of ['left', 'right']) k.rect(b, face, 6, h / 2 - 1.5, d - 12, 3, 'ink-2', 1, false)
    k.label(b, 'bottom', 0, d / 2 - 6, w, 12, bottom, 6, 'muted')
    return b
  }
  const leg = (x, z, y0, y1, size = 4, color = 'gold') => k.box('leg', x, (y0 + y1) / 2, z, size, Math.abs(y1 - y0), size, color)
  const wire = (id, x0, x1, y, z, dia, color) => k.cyl(id, (x0 + x1) / 2, y, z, dia, Math.abs(x1 - x0), color, 'x')
  return { ...k, socket, leg, wire }
}

// A spring antenna: stacked gold rings standing on a base at (x, yBase, z), y up is negative.
export function coil(k, x, yBase, z, turns = 8, dia = 22) {
  let y = yBase
  k.cyl('coil-base', x, y - 3, z, dia * 0.7, 6, 'gold')
  y -= 6
  for (let i = 0; i < turns; i++) {
    k.cyl('coil-turn', x, y - 2.5, z, dia, 5, 'gold')
    k.cyl('coil-gap', x, y - 6, z, dia * 0.75, 2, 'line-strong')
    y -= 7
  }
  k.cyl('coil-tip', x, y - 2, z, dia * 0.6, 4, 'gold')
}
