// #34 Mini water pump (submersible, 3-6 V): white body, blue lid, side outlet with clear hose, inlet slots at the bottom. Scale 4 units per mm.
import { socketKit } from './kit/socket.mjs'
const k = socketKit()
const { parts, box, cyl, label } = k
cyl('inlet-foot', 0, -4, 0, 80, 8, 'line-strong')
for (let i = 0; i < 6; i++) {
  const a = (i / 6) * Math.PI * 2
  box('inlet-slot', Math.cos(a) * 38, -6, Math.sin(a) * 38, 6, 4, 6, 'ink').line = false
}
cyl('body', 0, -8 - 50, 0, 96, 100, 'raised')
const tag = box('tag', 0, -60, 49, 50, 34, 2, 'sand')
label(tag, 'front', 0, 4, 50, 12, 'DC 3-6V', 6)
label(tag, 'front', 0, 18, 50, 10, '80-120 L/H', 5, 'ink-2')
cyl('lid', 0, -108 - 7, 0, 90, 14, 'blue')
cyl('outlet', 60, -96, 0, 26, 28, 'raised', 'x')
cyl('nozzle', 82, -96, 0, 18, 20, 'raised', 'x')
cyl('hose', 132, -96, 0, 24, 84, 'glass', 'x')
for (const [x, c] of [[-14, 'red-ink'], [14, 'ink-2']]) {
  cyl('wire', x, -122 - 30, 0, 7, 60, c)
  cyl('tip', x, -182 - 6, 0, 3.5, 12, 'raised')
}
const archived = { name: 'Mini water pump', parts }

// ---- Simulation backfill (2026-11): archived model in archive/water-pump.mjs, sim facts in water-pump.sim.json ----
import * as sim from './kit/sim.mjs'
// Group A: geometry unchanged (parts are the archived parts); markers only.
const tips = archived.parts.filter((p) => p.id === 'tip')
export default {
  name: archived.name, parts: archived.parts,
  markers: [{ name: 'PIN_PUMP_PLUS', at: sim.cylEnd(tips[0], -1), dir: '-y' }, { name: 'PIN_PUMP_MINUS', at: sim.cylEnd(tips[1], -1), dir: '-y' },
    { name: 'EMIT_WATER', at: sim.cylEnd(sim.byId(archived.parts, 'hose'), 1), dir: '+x', part: 'hose' }],
}
