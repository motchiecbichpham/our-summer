// #2 ESP32 DevKit V1: mint board on 2 x 15 pins, WROOM-32 module with its antenna past the edge.
import { devkit } from './kit/devkit.mjs'
const parts = devkit({
  name: 'ESP32 DEVKIT V1', note: 'WIFI + BLUETOOTH', W: 165, D: 84, n: 15, color: 'mint',
  module: { w: 76, d: 54, over: 10, canW: 51, canD: 46, text: 'ESP32', sub: 'WROOM-32' },
  buttons: ['EN', 'BOOT'], uart: 'CP2102',
})
const archived = { name: 'ESP32', parts }

// ---- Simulation backfill (2026-11): archived model in archive/esp32.mjs, sim facts in esp32.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: pin pitch 7.62 → Hub PITCH (uniform scale); buttons and LEDs get unique ids, button caps become parts.
const K = sim.PITCH / 7.62
let { parts: P2 } = sim.scaleSpec(archived, K)
// J1 = back row (left with the USB facing you), J2 = front row; both read from the antenna end (+x) to the USB (-x).
const names = JSON.parse(`["EN","VP","VN","D34","D35","D32","D33","D25","D26","D27","D14","D12","D13","GND","VIN","D23","D22","TX0","RX0","D21","D19","D18","D5","TX2","RX2","D4","D2","D15","GND_2","3V3"]`)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin' && p.box[2] < 0, { row: 'J1', names: names.slice(0, 15), along: '-x', dir: '+y' })
const j2 = sim.rebuildRow(j1.parts, (p) => p.id === 'pin' && p.box[2] > 0, { row: 'J2', names: names.slice(15), along: '-x', dir: '+y' })
P2 = [...j2.parts, ...j1.row.parts, ...j2.row.parts]
const [b1, b2] = sim.renameIds(P2, 'button', ["btn-en","btn-boot"])
const c1 = sim.discToPart(P2, b1, (d) => d.disc, `${b1.id}-cap`)
const c2 = sim.discToPart(P2, b2, (d) => d.disc, `${b2.id}-cap`)

const at = (id) => sim.topOf(sim.byId(P2, id))
export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers, ...j2.row.markers,
    { name: "PRESS_EN", at: sim.topOf(c1), dir: '-y', part: c1.id, travel: 2 },
    { name: "PRESS_BOOT", at: sim.topOf(c2), dir: '-y', part: c2.id, travel: 2 },
    { name: "EMIT_PWR", at: at("led-power"), dir: "-y", part: "led-power" }, { name: "EMIT_LED", at: at("led-blue"), dir: "-y", part: "led-blue" }],
}
