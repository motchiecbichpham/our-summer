// #3 ESP8266 NodeMCU: sand board on 2 x 15 pins, ESP-12E module inside the edge.
import { devkit } from './kit/devkit.mjs'
const parts = devkit({
  name: 'NODEMCU V2', note: 'ESP8266 WIFI', W: 147, D: 78, n: 15, color: 'sand',
  module: { w: 72, d: 48, over: 0, canW: 45, canD: 36, text: 'ESP8266', sub: 'ESP-12E' },
  buttons: ['RST', 'FLASH'], uart: 'CH340',
})
const archived = { name: 'ESP8266 NodeMCU', parts }

// ---- Simulation backfill (2026-11): archived model in archive/esp8266-nodemcu.mjs, sim facts in esp8266-nodemcu.sim.json ----
import * as sim from './kit/sim.mjs'
// Group B: pin pitch 7.62 → Hub PITCH (uniform scale); buttons and LEDs get unique ids, button caps become parts.
const K = sim.PITCH / 7.62
let { parts: P2 } = sim.scaleSpec(archived, K)
// J1 = back row (left with the USB facing you), J2 = front row; both read from the antenna end (+x) to the USB (-x).
const names = JSON.parse(`["A0","RSV","RSV_2","SD3","SD2","SD1","CMD","SD0","CLK","GND","3V3","EN","RST","GND_2","VIN","D0","D1","D2","D3","D4","3V3_2","GND_3","D5","D6","D7","D8","RX","TX","GND_4","3V3_3"]`)
const j1 = sim.rebuildRow(P2, (p) => p.id === 'pin' && p.box[2] < 0, { row: 'J1', names: names.slice(0, 15), along: '-x', dir: '+y' })
const j2 = sim.rebuildRow(j1.parts, (p) => p.id === 'pin' && p.box[2] > 0, { row: 'J2', names: names.slice(15), along: '-x', dir: '+y' })
P2 = [...j2.parts, ...j1.row.parts, ...j2.row.parts]
const [b1, b2] = sim.renameIds(P2, 'button', ["btn-rst","btn-flash"])
const c1 = sim.discToPart(P2, b1, (d) => d.disc, `${b1.id}-cap`)
const c2 = sim.discToPart(P2, b2, (d) => d.disc, `${b2.id}-cap`)
// The NodeMCU has no power LED: the second LED is the blue board LED on GPIO16 (D0).
const d0 = sim.byId(P2, "led-power"); d0.id = "led-d0"; d0.color = "glass"
const at = (id) => sim.topOf(sim.byId(P2, id))
export default {
  name: archived.name, parts: P2,
  markers: [...j1.row.markers, ...j2.row.markers,
    { name: "PRESS_RST", at: sim.topOf(c1), dir: '-y', part: c1.id, travel: 2 },
    { name: "PRESS_FLASH", at: sim.topOf(c2), dir: '-y', part: c2.id, travel: 2 },
    { name: "EMIT_LED", at: at("led-blue"), dir: "-y", part: "led-blue" }, { name: "EMIT_LED_D0", at: at("led-d0"), dir: "-y", part: "led-d0" }],
}
