// // #11 PIR motion sensor (HC-SR501): green board, white stepped Fresnel dome, TIME and SENS trimmers, 3 pins. Scale 4 units per mm.
// import { sensorModule } from './_module.mjs'
// const m = sensorModule({ s: 4, W: 150, D: 104, color: 'green', pins: ['VCC', 'OUT', 'GND'], code: 'HC-SR501', note: 'PIR MOTION', holes: [[-62, -40], [62, -40]], smd: [[-60, 30], [36, 34]] })
// const { box, cyl, rect, label, top, pot, board } = m
// const base = box('dome-base', 0, top - 5, -6, 84, 10, 84, 'raised')
// for (const face of ['front', 'back', 'left', 'right']) rect(base, face, 4, 3, 76, 1.5, 'line-strong', 0.8, false)
// let y = top - 10
// for (const [dia, len] of [[80, 18], [70, 14], [56, 11], [38, 8], [20, 5]]) {
//   cyl('dome', 0, y - len / 2 + 1, -6, dia, len, 'raised')
//   y -= len
// }
// pot(-60, -16)
// pot(60, -16)
// label(board, 'top', 2, 64, 30, 10, 'TIME', 5, 'ink-2')
// label(board, 'top', 118, 64, 30, 10, 'SENS', 5, 'ink-2')
// const jumper = box('jumper', 58, top - 5, 22, 12, 10, 18, 'amber')
// rect(jumper, 'top', 3, 3, 6, 12, 'gold', 1, false)
// export default { name: 'PIR', parts: m.parts }
