// // A glass bottle of lemon juice with a green cap, and a cut lemon half beside it.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const body = box('body', 0, -65, 0, 70, 130, 56, 'amber')
// rect(body, 'front', 6, 26, 58, 74, 'raised', 1.5)
// disc(body, 'front', 21, 32, 28, 'gold', 2)
// disc(body, 'front', 27, 38, 16, 'amber', 2.5)
// label(body, 'front', 6, 66, 58, 12, 'LEMON', 9)
// label(body, 'front', 6, 80, 58, 12, 'JUICE', 9)
// rect(body, 'front', 0, 120, 70, 3, 'gold', 1, false)
// rect(body, 'back', 8, 22, 54, 78, 'raised', 1.5)
// for (let i = 0; i < 4; i++) rect(body, 'back', 14, 32 + i * 10, i % 2 ? 26 : 40, 3, 'ink-2', 2, false)
// label(body, 'back', 8, 80, 54, 12, 'CITRIC ACID', 6, 'ink-2')
// for (const face of ['left', 'right']) {
//   rect(body, face, 0, 26, 56, 74, 'gold', 1.5)
//   disc(body, face, 16, 46, 24, 'amber', 2)
//   rect(body, face, 0, 120, 56, 3, 'gold', 1, false)
// }
// disc(body, 'bottom', 20, 13, 30, 'line-strong', 1)
// label(body, 'bottom', 0, 44, 70, 10, '250 ML', 6, 'muted')
// const shoulder = box('shoulder', 0, -138, 0, 52, 16, 42, 'amber')
// rect(shoulder, 'front', 0, 12, 52, 2, 'gold', 1, false)
// cyl('neck', 0, -152, 0, 24, 14, 'amber')
// cyl('cap', 0, -166, 0, 30, 16, 'green-3')
// cyl('cap-top', 0, -176, 0, 22, 4, 'green-2')
//
// // Lemon half, cut face up, with its segments.
// cyl('lemon-rind', 70, -9, 34, 60, 18, 'gold')
// cyl('lemon-pith', 70, -19, 34, 54, 3, 'raised')
// cyl('lemon-flesh', 70, -21, 34, 46, 2, 'amber')
// for (let i = 0; i < 4; i++) box('lemon-segment', 70, -22.5, 34, 44, 1, 2.5, 'raised', { rotate: [0, i * 45, 0], line: false })
// cyl('lemon-nub', 103, -9, 34, 10, 8, 'gold', 'x')
//
// export default { name: 'Lemon juice', parts }
