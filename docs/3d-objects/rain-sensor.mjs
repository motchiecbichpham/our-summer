// // #17 Rain sensor pad (FC-37): comb of gold traces on a red board with water drops, 2 pins. Scale 3 units per mm.
// import { boardKit } from './_board.mjs'
// const k = boardKit(3)
// const { parts, cyl, rect, disc, label, pcb, maleUp } = k
// const W = 162, D = 120, top = -11
// for (const [x, z] of [[-70, -48], [70, -48], [-70, 48], [70, 48]]) cyl('foot', x, -3, z, 12, 6, 'tread')
// const b = pcb('board', 0, top, 0, W, D, 'red')
// rect(b, 'top', 8, 8, 4, D - 16, 'gold', 1, false)
// rect(b, 'top', W - 12, 8, 4, D - 16, 'gold', 1, false)
// for (let i = 0; i < 13; i++) rect(b, 'top', i % 2 ? 20 : 12, 12 + i * 7.6, W - 32, 3, 'gold', 1, false)
// for (const [x, y, d] of [[40, 30, 14], [96, 58, 18], [60, 84, 10]]) disc(b, 'top', x, y, d, 'glass', 4)
// maleUp('pins', W / 2 - 22, -D / 2 + 4, 2, top)
// label(b, 'bottom', 0, D / 2 - 18, W, 16, 'FC-37 RAIN', 8)
// label(b, 'bottom', 0, D / 2, W, 12, 'WATER ON TRACES = SIGNAL', 5, 'ink-2')
// export default { name: 'Rain sensor', parts }
