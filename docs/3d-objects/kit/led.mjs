// Active copy of the archived ../_led.mjs (unchanged code, imports point at ./kit). Used by the backfilled specs.
// A 5 mm through-hole LED on its legs in a header socket. Scale 8 units per mm.
import { socketKit } from './socket.mjs'
export function ledPart({ legs, body, tip, front, back, bottom }) {
  const k = socketKit()
  const { cyl, box, socket, leg } = k
  socket({ w: 90, d: 40, holes: legs.map(([x]) => [x, 0]), front, back, bottom })
  for (const [x, len] of legs) leg(x, 0, -13, -13 - len, 4)
  const base = -13 - Math.min(...legs.map((l) => l[1]))
  cyl('flange', 0, base - 4, 0, 46, 8, body)
  cyl('body', 0, base - 8 - 20, 0, 40, 40, body)
  cyl('dome-1', 0, base - 48 - 4, 0, 34, 8, body)
  cyl('dome-2', 0, base - 56 - 3, 0, 22, 6, tip)
  box('glint', -10, base - 36, 19, 4, 16, 2, 'raised').line = false
  return k
}
