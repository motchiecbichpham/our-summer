// #7 DS18B20 waterproof probe: steel tube, black cable with a label sleeve, red/yellow/black wires. Scale 3 units per mm, lying on the floor.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, label, rect } = builder()

cyl('probe', 135, -9, 0, 18, 150, 'raised', 'x')
cyl('probe-tip', 213, -9, 0, 12, 6, 'line-strong', 'x')
cyl('crimp', 63, -10, 0, 20, 6, 'line-strong', 'x')
cyl('heat-shrink', 40, -8, 0, 16, 40, 'tread', 'x')
cyl('cable-1', -19, -6, 0, 12, 82, 'ink', 'x')
cyl('bend-1', -60, -6, 0, 12, 12, 'ink', 'y')
cyl('cable-2', -60, -6, 40, 12, 80, 'ink', 'z')
cyl('bend-2', -60, -6, 80, 12, 12, 'ink', 'y')
cyl('cable-3', -105, -6, 80, 12, 90, 'ink', 'x')
cyl('split', -158, -8, 80, 16, 16, 'tread', 'x')
for (const [z, c] of [[72, 'red-ink'], [80, 'gold'], [88, 'ink-2']]) {
  cyl('wire', -191, -3, z, 6, 50, c, 'x')
  cyl('tip', -220, -3, z, 3.5, 10, 'raised', 'x')
}
const tag = box('label-sleeve', -105, -8, 80, 48, 16, 16, 'sand')
label(tag, 'front', 0, 2, 48, 12, 'DS18B20', 6)
label(tag, 'top', 0, 2, 48, 12, 'DS18B20', 6)
label(tag, 'back', 0, 2, 48, 12, '-55..125C', 5, 'ink-2')
label(tag, 'bottom', 0, 2, 48, 12, 'WATERPROOF', 5, 'ink-2')
for (const face of ['left', 'right']) rect(tag, face, 2, 2, 12, 12, 'ink', 1, false)
const band = box('probe-band', 150, -9, 0, 30, 19, 19, 'rust')
label(band, 'top', 0, 3, 30, 13, 'TEMP', 5, 'raised')
label(band, 'front', 0, 3, 30, 13, 'TEMP', 5, 'raised')
label(band, 'back', 0, 3, 30, 13, 'TEMP', 5, 'raised')

const archived = { name: 'DS18B20', parts }

// ---- Simulation backfill (2026-11): archived model in archive/ds18b20.mjs, sim facts in ds18b20.sim.json ----
import * as sim from './kit/sim.mjs'
// Group A: geometry unchanged (parts are the archived parts); markers only.
const tips = archived.parts.filter((p) => p.id === 'tip')
export default {
  name: archived.name, parts: archived.parts,
  markers: [...['VCC', 'DATA', 'GND'].map((n, i) => ({ name: `PIN_${n}`, at: sim.cylEnd(tips[i], -1), dir: '-x' })),
    { name: 'SENSE', at: sim.cylEnd(sim.byId(archived.parts, 'probe-tip'), 1), dir: '+x' }],
}
