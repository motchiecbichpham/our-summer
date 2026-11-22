// // The volcano vessel: a clear plastic cup with measuring marks, a rolled rim and a foot ring.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, label } = builder()
//
// cyl('foot', 0, -4, 0, 82, 8, 'blue')
// const steps = [[86, 0], [92, 1], [98, 2], [104, 3], [110, 4]]
// for (const [dia, i] of steps) cyl(`wall-${i}`, 0, -8 - 18 - i * 36, 0, dia, 36, 'blue')
// cyl('rim', 0, -190, 0, 118, 8, 'raised')
// cyl('rim-inner', 0, -194, 0, 100, 2, 'glass')
// for (let i = 0; i < 4; i++) {
//   const y = -40 - i * 36
//   const r = (86 + (i + 0.6) * 6) / 2
//   box(`mark-${i}`, 0, y, r, i % 2 ? 16 : 26, 3, 4, 'ink-2', { line: false })
// }
// const plate = box('plate', 0, -112, -50, 40, 18, 6, 'raised')
// label(plate, 'back', 0, 3, 40, 12, '250 ML', 7, 'ink-2')
// const tag = box('tag', 0, -60, 45, 30, 12, 4, 'amber')
// label(tag, 'front', 0, 0, 30, 12, 'CUP', 6, 'ink')
//
// export default { name: 'Bottle or cup', parts }
