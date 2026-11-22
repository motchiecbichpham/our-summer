// // A green bottle of sparkling water and a glass with raisins dancing on the bubbles.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const body = box('body', 0, -80, 0, 68, 160, 68, 'green')
// const bubbles = [[8, 12, 8], [44, 20, 6], [22, 30, 5], [52, 112, 7], [14, 118, 6], [34, 130, 9], [50, 140, 5], [10, 144, 4]]
// for (const face of ['front', 'back', 'left', 'right']) {
//   rect(body, face, 0, 52, 68, 46, 'raised', 1.5)
//   for (const [x, y, d] of bubbles) disc(body, face, x, y, d, 'raised', 2)
// }
// label(body, 'front', 0, 56, 68, 12, 'SPARKLING', 7)
// label(body, 'front', 0, 68, 68, 14, 'WATER', 9)
// label(body, 'front', 0, 84, 68, 10, 'CO2', 6, 'green-3')
// for (let i = 0; i < 3; i++) rect(body, 'back', 10, 58 + i * 9, i % 2 ? 30 : 46, 3, 'ink-2', 2, false)
// label(body, 'back', 0, 84, 68, 10, 'SERVE COLD', 6)
// label(body, 'left', 0, 68, 68, 12, 'FIZZ', 8, 'green-3')
// label(body, 'right', 0, 68, 68, 12, 'BUBBLES', 7, 'green-3')
// disc(body, 'bottom', 14, 14, 40, 'green-3', 1)
// label(body, 'bottom', 0, 56, 68, 10, '1 L', 6, 'ink-2')
// box('shoulder-1', 0, -168, 0, 54, 16, 54, 'green')
// box('shoulder-2', 0, -183, 0, 36, 14, 36, 'green')
// cyl('neck', 0, -200, 0, 24, 20, 'green')
// cyl('cap', 0, -216, 0, 30, 14, 'blue')
// cyl('cap-top', 0, -225, 0, 22, 4, 'raised')
//
// // Glass of sparkling water with bubbles and two raisins on top.
// cyl('glass', 66, -32, 48, 46, 64, 'blue')
// cyl('glass-water', 66, -64.5, 48, 40, 1, 'glass', 'y', { line: false })
// for (const [x, z, d] of [[58, 40, 6], [74, 54, 5], [70, 40, 4], [56, 58, 5]]) cyl('fizz', x, -66, z, d, 3, 'raised')
// box('raisin-1', 66, -67, 48, 8, 4, 6, 'ink-2', { rotate: [0, 30, 0] })
// box('raisin-2', 74, -67, 44, 7, 4, 5, 'ink-2', { rotate: [0, -20, 0] })
//
// export default { name: 'Carbonated water', parts }
