// // #20 Sound sensor module: electret microphone capsule, multi-turn gain trimmer, 4 pins. Scale 4 units per mm.
// import { sensorModule } from './_module.mjs'
// const m = sensorModule({ s: 4, W: 136, D: 64, color: 'violet', pins: ['AO', 'GND', 'VCC', 'DO'], code: 'SOUND', note: 'MIC + LM393', holes: [[56, -20]] })
// const { box, cyl, rect, disc, label, top, led, chip, board } = m
// cyl('mic', -44, top - 14, -6, 40, 28, 'raised')
// cyl('mic-felt', -44, top - 28.5, -6, 34, 1.5, 'ink-2')
// const trim = box('gain', 14, top - 10, -12, 40, 20, 18, 'blue')
// disc(trim, 'top', 2, 4, 10, 'gold', 3)
// rect(trim, 'front', 4, 4, 32, 2, 'line-strong', 1, false)
// label(board, 'top', 64, 4, 40, 8, 'GAIN', 5, 'ink-2')
// led(44, 6, 'red-ink')
// led(54, 6, 'green-3')
// chip('lm393', 14, top, 12, 22, 12, { h: 4 })
// export default { name: 'Sound sensor', parts: m.parts }
