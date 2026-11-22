// // A white tub of citric acid crystals with a violet screw lid, a scoop and loose crystals.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const tub = box('tub', 0, -50, 0, 90, 100, 90, 'raised')
// rect(tub, 'front', 0, 20, 90, 58, 'violet', 1.5)
// label(tub, 'front', 0, 26, 90, 14, 'CITRIC', 10)
// label(tub, 'front', 0, 40, 90, 14, 'ACID', 10)
// label(tub, 'front', 0, 58, 90, 12, 'C6H8O7', 7, 'ink-2')
// for (const [x, y] of [[14, 86], [30, 90], [46, 86], [62, 90]]) rect(tub, 'front', x, y, 8, 6, 'line-strong', 1.5)
// rect(tub, 'back', 10, 16, 70, 62, 'violet', 1.5)
// for (let i = 0; i < 4; i++) rect(tub, 'back', 18, 26 + i * 10, i % 2 ? 34 : 52, 3, 'ink-2', 2, false)
// label(tub, 'back', 10, 84, 70, 10, 'DRY ACID', 6, 'ink-2')
// for (const face of ['left', 'right']) {
//   rect(tub, face, 0, 20, 90, 58, 'violet', 1.5)
//   label(tub, face, 0, 42, 90, 12, 'FIZZ WHEN WET', 6, 'ink-2')
// }
// disc(tub, 'bottom', 25, 25, 40, 'line-strong', 1)
// label(tub, 'bottom', 0, 72, 90, 10, 'NET 250 G', 6, 'muted')
//
// const lid = box('lid', 0, -108, 0, 96, 16, 96, 'violet')
// for (const face of ['front', 'back', 'left', 'right']) {
//   for (let k = 0; k < 6; k++) rect(lid, face, 9 + k * 15, 3, 3, 10, 'ink-2', 2, false)
// }
// disc(lid, 'top', 36, 18, 24, 'raised', 2)
// label(lid, 'top', 0, 56, 96, 12, 'KEEP DRY', 7, 'ink-2')
//
// // Scoop holding a heap of crystals, and a few crystals on the floor.
// cyl('scoop-bowl', 82, -8, 54, 34, 16, 'blue')
// cyl('scoop-heap', 82, -18, 54, 26, 6, 'raised')
// const handle = box('scoop-handle', 82, -6, 92, 10, 5, 44, 'blue')
// disc(handle, 'top', 2, 30, 6, 'ink-2', 1, false)
// box('crystal-1', 40, -5, 70, 10, 10, 10, 'raised', { rotate: [0, 30, 0] })
// box('crystal-2', 54, -4, 84, 8, 8, 8, 'raised', { rotate: [0, 60, 0] })
// box('crystal-3', 30, -4, 90, 8, 8, 8, 'violet', { rotate: [0, 15, 0] })
//
// export default { name: 'Citric acid powder', parts }
