// Two pencils sharpened at both ends, held by a card and wired to a 9 V battery.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, label } = builder()

for (const [id, x, c] of [['plus', -24, 'error'], ['minus', 24, 'glass']]) {
  cyl(`${id}-lead`, x, -6, 0, 6, 12, 'ink-2')
  cyl(`${id}-cone`, x, -17, 0, 12, 12, 'sand')
  cyl(`${id}-pencil`, x, -72, 0, 18, 100, 'glow')
  cyl(`${id}-top-cone`, x, -126, 0, 11, 10, 'sand')
  cyl(`${id}-top-lead`, x, -135, 0, 6, 10, 'ink-2')
  box(`${id}-clip`, x, -140, 0, 14, 16, 12, c)
  box(`${id}-wire-up`, x, -158, 0, 4, 24, 4, c)
  box(`${id}-wire-in`, x / 2 + (x > 0 ? 3 : -3), -170, 0, Math.abs(x) - 2, 4, 4, c)
}
const card = box('card', 0, -92, 0, 116, 6, 84, 'raised')
label(card, 'top', 0, 64, 116, 12, 'KEEP APART', 9)
label(card, 'bottom', 0, 8, 116, 12, 'GRAPHITE', 9)
const pack = box('pack', 0, -192, 0, 46, 44, 28, 'ink-2')
rect(pack, 'front', 0, 0, 46, 13, 'gold', 1.5)
rect(pack, 'back', 0, 0, 46, 13, 'gold', 1.5)
label(pack, 'front', 0, 20, 46, 16, '9V', 12, 'raised')
label(pack, 'back', 0, 20, 46, 16, '9V', 12, 'raised')

export default { name: 'Pencil electrodes', parts }
