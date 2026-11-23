// Phototransistor from the Arduino Starter Kit: a clear 5 mm LED-style package on two legs in a header socket.
// Built with the same LED helper as led.mjs (scale 8 units per mm), then scaled to the Hub pitch.
import { ledPart } from './kit/led.mjs'
import * as sim from './kit/sim.mjs'

const k = ledPart({ legs: [[-10, 56], [10, 48]], body: 'glass', tip: 'raised', front: 'C   E', back: 'PHOTO NPN', bottom: 'PT 5MM' })
const K = sim.PITCH / 2.54 / 8
const { parts: P2 } = sim.scaleSpec({ name: 'Phototransistor', parts: k.parts }, K)
const t = sim.socketTails(P2, sim.resocket(P2), ['C', 'E'])
export default {
  name: 'Phototransistor',
  parts: [...P2, ...t.parts],
  markers: [...t.markers, { name: 'SENSE', at: sim.topOf(sim.byId(P2, 'dome-2')), dir: '-y' }],
}
