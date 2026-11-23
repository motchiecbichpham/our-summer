// An axial through-hole resistor (1/4 W) with its legs bent down 4 holes apart, as it sits on a breadboard.
// Hub scale (PITCH = 10 units per 2.54 mm). Bands are thin rings around the body, in the resistor colour code.
import { builder } from './helpers.mjs'
import { PITCH, gridPins } from './sim.mjs'

export function resistorPart({ name, bands, code }) {
  const { parts, box, cyl } = builder()
  const span = 4 * PITCH
  const bodyY = -22
  cyl('body', 0, bodyY, 0, 10, 26, 'sand', 'x')
  for (const x of [-13.5, 13.5]) cyl('cap', x, bodyY, 0, 11, 3, 'sand', 'x')
  bands.forEach((color, i) => cyl(`band-${i}`, -8 + i * 4.5 + (i === bands.length - 1 ? 3 : 0), bodyY, 0, 10.6, 2.2, color, 'x'))
  for (const s of [-1, 1]) {
    box('lead', s * (15 + (span / 2 - 15) / 2), bodyY, 0, span / 2 - 15 + 1.2, 1.2, 1.2, 'line-strong')
    box('leg', s * (span / 2), (bodyY + 0) / 2, 0, 1.2, -bodyY + 0.6, 1.2, 'line-strong')
  }
  box('code-tag', 0, bodyY + 9, 0, 0.5, 0.5, 0.5, 'sand', { line: false, decals: [] })
  const pins = gridPins({ names: ['L1', 'L2'], at: [[-span / 2, 0], [span / 2, 0]], y: 0, len: 8, color: 'line-strong' })
  return { name, parts: [...parts.filter((p) => p.id !== 'code-tag'), ...pins.parts], markers: pins.markers, code }
}
