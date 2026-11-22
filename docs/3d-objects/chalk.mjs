// // An open box of coloured chalk sticks, with one stick and a broken piece on the floor.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, label } = builder()
//
// const crate = box('chalk-box', 0, -40, 0, 100, 80, 50, 'blue')
// label(crate, 'front', 0, 12, 100, 14, 'CHALK', 11)
// label(crate, 'front', 0, 28, 100, 10, 'CACO3', 7, 'ink-2')
// for (const [i, color] of ['raised', 'red', 'mint', 'amber', 'violet'].entries()) rect(crate, 'front', 14 + i * 15, 46, 10, 20, color, 2)
// rect(crate, 'front', 0, 72, 100, 3, 'glass', 1, false)
// rect(crate, 'back', 10, 12, 80, 50, 'raised', 1.5)
// for (let i = 0; i < 3; i++) rect(crate, 'back', 18, 20 + i * 10, i % 2 ? 40 : 60, 3, 'ink-2', 2, false)
// label(crate, 'back', 10, 48, 80, 10, 'FIZZES IN ACID', 6)
// for (const face of ['left', 'right']) {
//   label(crate, face, 0, 14, 50, 12, 'X12', 8)
//   rect(crate, face, 20, 36, 10, 30, 'raised', 2)
// }
// rect(crate, 'top', 4, 4, 92, 42, 'ink-2', 1.5)
// label(crate, 'bottom', 0, 20, 100, 10, '12 STICKS', 6, 'ink-2')
//
// const colours = ['raised', 'red', 'mint', 'amber', 'violet', 'raised', 'green']
// colours.forEach((color, i) => cyl(`stick-${i + 1}`, -36 + i * 12, -84 - (i % 2) * 6, i % 2 ? -8 : 8, 11, 36 + (i % 2) * 12, color))
//
// // A stick on the floor, a broken piece and some dust.
// cyl('loose-stick', 16, -6, 50, 12, 64, 'raised', 'x')
// cyl('broken-piece', 74, -6, 34, 12, 22, 'red', 'z')
// cyl('dust', 58, -0.75, 62, 26, 1.5, 'raised', 'y', { line: false })
//
// export default { name: 'Chalk', parts }
