// 10 kilo-ohm resistor from the Arduino Starter Kit: brown, black, orange, gold.
import { resistorPart } from './kit/resistor.mjs'
const r = resistorPart({ name: 'Resistor 10 kΩ', bands: ['rust', 'ink', 'amber', 'gold'] })
export default { name: r.name, parts: r.parts, markers: r.markers }
