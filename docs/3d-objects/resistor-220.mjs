// 220 ohm resistor from the Arduino Starter Kit: red, red, brown, gold.
import { resistorPart } from './kit/resistor.mjs'
const r = resistorPart({ name: 'Resistor 220 Ω', bands: ['red', 'red', 'rust', 'gold'] })
export default { name: r.name, parts: r.parts, markers: r.markers, views: undefined }
