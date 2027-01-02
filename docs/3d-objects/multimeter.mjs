// A yellow digital multimeter with a dial and two test leads.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, rect, label, screws } = builder()

const body = box('body', 0, -80, 0, 84, 156, 34, 'glow')
const face = box('face', 0, -80, 18, 72, 142, 4, 'ink-2')
box('screen', 0, -126, 21, 58, 32, 4, 'green')
label(face, 'front', 0, 46, 72, 8, 'VOLTS', 6, 'raised')
label(box('digits', 0, -126, 23.6, 52, 24, 1.5, 'green', { line: false }), 'front', 0, 4, 52, 17, '0.90', 14)
cyl('dial', 0, -74, 24, 44, 9, 'line-strong', 'z')
box('pointer', 0, -84, 30, 5, 20, 4, 'error')
for (const [id, x, c] of [['red', -18, 'error'], ['black', 18, 'tread']]) {
  cyl(`jack-${id}`, x, -22, 23, 14, 8, c, 'z')
  box(`lead-${id}`, x, -5, 44, 6, 6, 44, c)
  cyl(`plug-${id}`, x, -14, 28, 9, 12, c, 'z')
  box(`drop-${id}`, x, -10, 33, 6, 12, 6, c)
  cyl(`probe-${id}`, x, -6, 78, 11, 32, c, 'z')
  cyl(`tip-${id}`, x, -6, 99, 4, 12, 'line-strong', 'z')
}
rect(body, 'back', 14, 24, 56, 84, 'amber', 1.5)
label(body, 'back', 14, 34, 56, 12, 'BATTERY', 8)
label(body, 'back', 14, 74, 56, 12, 'MAX 20 V', 7)
screws(body, 'back', 84, 156, 7, 7)
for (const f of ['left', 'right']) for (let i = 0; i < 4; i++) rect(body, f, 7, 50 + i * 10, 20, 4, 'gold', 1.5)
label(body, 'bottom', 0, 11, 84, 12, 'DMM-01', 9)

export default { name: 'Multimeter', parts }
