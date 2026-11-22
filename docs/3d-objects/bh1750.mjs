// // #10 BH1750 (GY-302): blue breakout with a lux sensor window, two mounting holes, 5 pins.
// import { sensorModule } from './_module.mjs'
// const { k, board, top } = sensorModule({
//   W: 84, D: 111, color: 'blue', pins: ['VCC', 'GND', 'SCL', 'SDA', 'ADD'], holes: [[-25, -40.5], [25, -40.5]],
//   smd: [[-24, 12], [22, 12], [24, -12], [-6, 24]], code: 'GY-302', note: 'LIGHT LUX',
// })
// const { parts, rect, label, chip } = k
// const s = chip('sensor', 0, top, -14, 26, 18, { h: 6 })
// rect(s, 'top', 6, 5, 14, 8, 'glass', 1)
// label(board, 'top', 22, 60, 40, 8, 'BH1750', 5, 'ink-2')
// chip('regulator', 0, top, -36, 18, 10, { h: 6, legs: 'none' })
// export default { name: 'BH1750', parts }
