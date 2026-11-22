// // #47 Step-down regulator (LM2596): blue board with the power chip, a big inductor, two capacitors, a multi-turn trimmer and IN/OUT pads. Scale 4 units per mm.
// import { boardKit } from './_board.mjs'
// const k = boardKit(4)
// const { parts, box, cyl, rect, disc, label, pcb, chip } = k
// const W = 172, D = 84, top = -12
// for (const [x, z] of [[-78, -34], [78, -34], [-78, 34], [78, 34]]) cyl('foot', x, -3.5, z, 10, 7, 'tread')
// const b = pcb('board', 0, top, 0, W, D, 'blue')
// for (const [x, y, t] of [[4, 6, 'IN+'], [4, 62, 'IN-'], [W - 20, 6, 'OUT+'], [W - 20, 62, 'OUT-']]) {
//   disc(b, 'top', x, y, 16, 'gold', 1)
//   disc(b, 'top', x + 5, y + 5, 6, 'ink', 1.2, false)
//   label(b, 'top', x + (x < 20 ? 16 : -22), y + 3, 22, 10, t, 4, 'ink-2')
// }
// const ic = chip('lm2596', -20, top, 18, 40, 30, { h: 9, legs: 'none', text: 'LM2596', size: 5 })
// box('tab', -20, top - 1, -1, 34, 2, 8, 'line-strong')
// const ind = box('inductor', 28, top - 14, -6, 48, 28, 48, 'ink-2')
// disc(ind, 'top', 8, 8, 32, 'tread', 1.5)
// label(ind, 'top', 0, 18, 48, 12, '33', 7, 'raised')
// for (const x of [-52, 62]) {
//   cyl('capacitor', x, top - 22, 18, 30, 44, 'ink-2')
//   cyl('cap-top', x, top - 44.5, 18, 22, 1, 'line-strong')
// }
// const trim = box('trimmer', -42, top - 10, -26, 38, 20, 18, 'blue')
// disc(trim, 'top', 2, 4, 10, 'gold', 3)
// rect(trim, 'front', 4, 4, 30, 2, 'line-strong', 1, false)
// label(b, 'top', 92, 2, 50, 10, 'ADJ', 5, 'ink-2')
// box('diode', 0, top - 2, -26, 14, 4, 8, 'ink-2')
// label(b, 'bottom', 0, 30, W, 14, 'DC-DC BUCK', 8)
// label(b, 'bottom', 0, 46, W, 10, 'IN 4-40V  OUT 1.25-37V', 5, 'ink-2')
// export default { name: 'Step-down regulator', parts }
