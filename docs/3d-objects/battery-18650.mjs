// #45 18650 battery and TP4056 charger: green-wrapped cell in a sand holder, wired to the blue charger board with USB and two status LEDs. Scale 3 units per mm.
import { boardKit } from './kit/board.mjs'
const k = boardKit(3)
const { parts, box, cyl, rect, disc, label, pcb, chip, usbMicro } = k
const base = box('holder', 0, -6, 0, 212, 12, 70, 'sand')
label(base, 'bottom', 0, 26, 212, 18, '1 X 18650  3.7V', 9)
for (const s of [-1, 1]) {
  const end = box('holder-end', s * 102, -12 - 25, 0, 8, 50, 70, 'sand')
  rect(end, s < 0 ? 'right' : 'left', 25, 15, 20, 20, s < 0 ? 'raised' : 'gold', 1.5)
}
for (const z of [-32, 32]) box('lip', 0, -12 - 8, z, 196, 16, 6, 'sand')
cyl('cell', 0, -12 - 27, 0, 54, 190, 'green-2', 'x')
cyl('cell-band', 40, -39, 0, 55, 40, 'raised', 'x')
cyl('cell-plus', 96.5, -39, 0, 24, 3, 'raised', 'x')
cyl('cell-ring', -94, -39, 0, 50, 2, 'line-strong', 'x')
const C = 92
for (const [x, z] of [[-34, C - 22], [34, C - 22], [-34, C + 22], [34, C + 22]]) cyl('foot', x, -2, z, 8, 4, 'tread')
const b = pcb('charger', 0, -9, C, 78, 51, 'blue')
usbMicro('usb', -36, -9, C)
chip('tp4056', 6, -9, C, 16, 12, { h: 3, text: '4056', size: 4 })
box('led-charge', 22, -11, C - 12, 6, 4, 5, 'red-ink')
box('led-done', 22, -11, C + 12, 6, 4, 5, 'glass')
for (const [x, y, t] of [[60, 4, 'B+'], [60, 38, 'B-'], [70, 14, 'OUT+'], [70, 28, 'OUT-']]) { disc(b, 'top', x, y, 8, 'gold', 1) }
label(b, 'top', 8, 40, 40, 8, 'TP4056', 5, 'ink-2')
label(b, 'bottom', 0, 20, 78, 12, '1A CHARGER', 6)
for (const [x, c] of [[24, 'red-ink'], [34, 'ink-2']]) k.cyl('wire', x, -6, 35 + 15, 6, 40, c, 'z')
const archived = { name: '18650 + TP4056', parts }

// ---- Simulation backfill (2026-11): archived model in archive/battery-18650.mjs, sim facts in battery-18650.sim.json ----
import * as sim from './kit/sim.mjs'
// Group A: geometry unchanged (parts are the archived parts); markers only. OUT+/OUT- are the solder pads on the charger, USB is the micro-USB socket.
const ch = sim.byId(archived.parts, 'charger'), usbP = sim.byId(archived.parts, 'usb')
const emit = (name, id) => ({ name, at: sim.topOf(sim.byId(archived.parts, id)), dir: '-y', part: id })
export default {
  name: archived.name, parts: archived.parts,
  markers: [{ name: 'PIN_USB', at: sim.onFace(usbP, 'left', usbP.box[5] / 2, usbP.box[4] / 2), dir: '-x' },
    { name: 'PIN_OUT+', at: sim.onFace(ch, 'top', 74, 18), dir: '-y' }, { name: 'PIN_OUT-', at: sim.onFace(ch, 'top', 74, 32), dir: '-y' },
    emit('EMIT_CHARGE', 'led-charge'), emit('EMIT_DONE', 'led-done')],
}
