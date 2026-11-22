// // A sachet of dry yeast standing in a little card stand, with a pile of granules beside it.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const sachet = box('sachet', 0, -66, 0, 80, 120, 12, 'sand')
// for (const face of ['front', 'back']) {
//   rect(sachet, face, 0, 0, 80, 14, 'rust', 1.5)
//   rect(sachet, face, 0, 106, 80, 14, 'rust', 1.5)
//   for (let k = 0; k < 9; k++) {
//     rect(sachet, face, 4 + k * 8, 2, 3, 10, 'red-ink', 1.6, false)
//     rect(sachet, face, 4 + k * 8, 108, 3, 10, 'red-ink', 1.6, false)
//   }
// }
// label(sachet, 'front', 0, 22, 80, 12, 'DRY', 9)
// label(sachet, 'front', 0, 34, 80, 14, 'YEAST', 11)
// rect(sachet, 'front', 22, 62, 36, 20, 'gold', 2)
// for (const x of [30, 38, 46]) rect(sachet, 'front', x, 64, 3, 8, 'rust', 2.5, false)
// label(sachet, 'front', 0, 88, 80, 10, '7 G', 7, 'ink-2')
// for (let i = 0; i < 4; i++) rect(sachet, 'back', 10, 24 + i * 10, i % 2 ? 36 : 58, 3, 'ink-2', 2, false)
// label(sachet, 'back', 0, 70, 80, 10, 'ADD SUGAR', 6)
// label(sachet, 'back', 0, 82, 80, 10, 'WARM WATER', 6, 'rust')
// for (const face of ['left', 'right']) {
//   rect(sachet, face, 0, 0, 12, 14, 'rust', 1.5)
//   rect(sachet, face, 0, 106, 12, 14, 'rust', 1.5)
//   rect(sachet, face, 5, 14, 2, 92, 'line-strong', 1, false)
// }
//
// // Card stand holding the sachet.
// const stand = box('stand', 0, -6, 0, 96, 12, 30, 'amber')
// rect(stand, 'top', 4, 8, 88, 14, 'ink-2', 1.5, false)
// label(stand, 'front', 0, 1, 96, 10, 'LIVING YEAST', 5, 'rust')
// label(stand, 'back', 0, 1, 96, 10, 'BREADY SMELL', 5, 'rust')
// label(stand, 'bottom', 0, 10, 96, 10, 'KEEP COOL', 5, 'muted')
//
// // Granules pile and loose grains.
// cyl('pile', 74, -4, 48, 40, 8, 'sand')
// cyl('pile-top', 74, -10, 48, 24, 6, 'sand')
// for (const [x, z, ry] of [[52, 72, 20], [98, 62, 50], [90, 30, 10], [62, 26, 70]]) box('grain', x, -2, z, 5, 4, 5, 'gold', { rotate: [0, ry, 0] })
//
// export default { name: 'Dry yeast', parts }
