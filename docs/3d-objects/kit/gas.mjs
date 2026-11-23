// Active copy of the archived ../_gas.mjs (unchanged code, imports point at ./kit). Used by the backfilled specs.
// MQ-series gas sensor module: steel mesh can on a bakelite ring, LM393 comparator, trimmer, 4 pins. Scale 4 units per mm.
import { sensorModule } from './module.mjs'
export function gasModule({ code, note, color, ring }) {
  const m = sensorModule({ s: 4, W: 128, D: 96, color, pins: ['VCC', 'GND', 'DO', 'AO'], code, note, holes: [[-50, -36]] })
  const { box, cyl, rect, label, top, pot, led, chip, board } = m
  cyl('ring', 18, top - 4, -4, 80, 8, ring)
  cyl('can', 18, top - 8 - 20 + 1, -4, 72, 40, 'raised')
  cyl('can-top', 18, top - 48 - 1, -4, 58, 3, 'line-strong')
  cyl('mesh', 18, top - 51 - 1, -4, 40, 2, 'muted')
  pot(-44, -18)
  led(-50, 6, 'red-ink')
  led(-36, 6, 'green-3')
  chip('lm393', -44, top, 22, 22, 12, { h: 4 })
  label(board, 'top', 0, 4, 40, 8, code, 5, 'ink-2')
  return m
}
