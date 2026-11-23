// // #49 L298N motor driver: red board, black finned heatsink, motor A/B screw terminals, power terminal, 6 control pins with ENA/ENB jumpers. Scale 4 units per mm.
// import { boardKit } from './_board.mjs'
// const k = boardKit(4)
// const { parts, box, cyl, rect, disc, label, pcb, chip, maleUp, P } = k
// const W = 172, D = 172, top = -16
// for (const [x, z] of [[-76, -76], [76, -76], [-76, 76], [76, 76]]) cyl('standoff', x, -5.5, z, 12, 11, 'gold')
// const b = pcb('board', 0, top, 0, W, D, 'red')
// for (const [x, y] of [[4, 4], [W - 16, 4], [4, D - 16], [W - 16, D - 16]]) disc(b, 'top', x, y, 12, 'gold', 1)
// const hs = box('heatsink-base', 0, top - 6, -46, 92, 12, 60, 'ink-2')
// label(hs, 'front', 0, 1, 92, 10, 'L298N', 6, 'raised')
// for (let i = 0; i < 7; i++) box('fin', -40 + i * 13.3, top - 12 - 36, -46, 5, 72, 60, 'ink-2')
// chip('l298', 0, top, -8, 56, 14, { h: 10, legs: 'both' })
// const term = (x, z, ways, alongX) => {
//   const pitch = 20, [w, d] = alongX ? [ways * pitch, 30] : [30, ways * pitch]
//   const p = box('terminal', x, top - 20, z, w, 40, d, 'blue')
//   for (let i = 0; i < ways; i++) {
//     const [tx, ty] = alongX ? [i * pitch + 4, 3] : [3, i * pitch + 4]
//     disc(p, 'top', tx, ty, 12, 'raised', 1.5)
//     rect(p, 'top', tx + 5, ty + 1, 2, 10, 'line-strong', 1.6, false)
//   }
// }
// term(-68, -48, 2, false)
// term(68, -48, 2, false)
// term(-46, 66, 3, true)
// label(b, 'top', 4, 120, 30, 8, 'OUT1 2', 4, 'ink-2')
// label(b, 'top', 138, 120, 30, 8, 'OUT3 4', 4, 'ink-2')
// label(b, 'top', 14, 102, 60, 8, '12V GND 5V', 4, 'ink-2')
// maleUp('control', 18, 62, 6, top, { len: 14 })
// for (const x of [18, 18 + 5 * P]) box('jumper', x + P / 2, top - 14, 62 + P / 2, 7, 12, 7, 'tread')
// label(b, 'top', 104, 160, 50, 8, 'ENA IN1-4 ENB', 4, 'ink-2')
// for (const x of [44, 64]) { cyl('capacitor', x, top - 22, 30, 30, 44, 'ink-2'); cyl('cap-top', x, top - 44.5, 30, 22, 1, 'line-strong') }
// chip('78m05', -50, top, 26, 18, 14, { h: 6, legs: 'none' })
// box('led', -64, top - 2, 44, 7, 4, 6, 'red-ink')
// label(b, 'bottom', 0, 70, W, 16, 'L298N DUAL H-BRIDGE', 8)
// label(b, 'bottom', 0, 88, W, 12, '2 MOTORS  5-35V', 5, 'ink-2')
// export default { name: 'L298N motor driver', parts }
