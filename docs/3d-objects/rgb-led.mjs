// #28 RGB LED: milky 5 mm LED with 4 legs (R, common -, G, B), coloured dots on the socket.
import { ledPart } from './kit/led.mjs'
const k = ledPart({ legs: [[-30, 50], [-10, 58], [10, 50], [30, 50]], body: 'raised', tip: 'glass', front: 'R  -  G  B', back: 'COMMON CATHODE', bottom: 'RGB 5MM' })
const sock = k.parts.find((p) => p.id === 'socket')
for (const [i, c] of ['red-ink', 'ink-2', 'green-3', 'glass'].entries()) k.disc(sock, 'top', 45 - 30 + i * 20 - 4, 30, 8, c, 1)
const archived = { name: 'RGB LED', parts: k.parts }

// ---- Simulation backfill (2026-11): archived model in archive/rgb-led.mjs, sim facts in rgb-led.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: Hub scale (archived scale 8 units/mm), legs snapped to the grid, socket tails as pins.
const K = sim.PITCH / 2.54 / 8
const { parts: P2 } = sim.scaleSpec(archived, K)
const t = sim.socketTails(P2, sim.resocket(P2), ['R', 'COM', 'G', 'B'])
const at = sim.topOf(sim.byId(P2, 'dome-2'))
export default { name: archived.name, parts: [...P2, ...t.parts], markers: [...t.markers, ...['R', 'G', 'B'].map((c) => ({ name: `EMIT_${c}`, at, dir: '-y', part: 'body' }))] }
