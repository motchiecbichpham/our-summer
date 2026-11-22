// // A gable-top carton of whole milk and a glass of milk beside it.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const body = box('body', 0, -70, 0, 70, 140, 70, 'raised')
// for (const face of ['front', 'back', 'left', 'right']) {
//   rect(body, face, 0, 0, 70, 44, 'blue', 1.5)
//   rect(body, face, 0, 120, 70, 20, 'blue', 1.5)
// }
// label(body, 'front', 0, 6, 70, 14, 'WHOLE', 9)
// label(body, 'front', 0, 22, 70, 16, 'MILK', 11)
// rect(body, 'front', 26, 56, 18, 32, 'blue', 2)
// rect(body, 'front', 29, 62, 12, 24, 'raised', 2.5)
// label(body, 'front', 0, 96, 70, 10, '3.5% FAT', 7, 'ink-2')
// label(body, 'front', 0, 124, 70, 12, '1 L', 7)
// for (let i = 0; i < 4; i++) rect(body, 'back', 10, 54 + i * 10, i % 2 ? 30 : 48, 3, 'ink-2', 2, false)
// label(body, 'back', 0, 98, 70, 10, 'KEEP COLD', 6)
// label(body, 'back', 0, 124, 70, 12, 'PROTEIN', 6)
// for (const face of ['left', 'right']) {
//   for (const [x, y, d] of [[10, 54, 16], [38, 64, 12], [20, 86, 14], [46, 92, 10]]) disc(body, face, x, y, d, 'ink-2', 1.5)
//   label(body, face, 0, 14, 70, 14, 'MILK', 8)
// }
// label(body, 'bottom', 0, 22, 70, 10, 'BEST BEFORE', 6, 'muted')
//
// // Gable top: two sloped panels, stepped gable ends under them, and the sealed fin.
// box('gable-1', 0, -144, 0, 68, 8, 46, 'raised')
// box('gable-2', 0, -152, 0, 68, 8, 24, 'raised')
// box('gable-3', 0, -159, 0, 68, 6, 8, 'raised')
// for (const [side, rx] of [[1, 35], [-1, -35]]) {
//   const roof = box(side > 0 ? 'gable-front' : 'gable-back', 0, -152.5, side * 17.5, 72, 4, 44, 'blue', { rotate: [rx, 0, 0] })
//   rect(roof, 'top', 0, side > 0 ? 40 : 2, 72, 2, 'ink-2', 1, false)
// }
// const fin = box('fin', 0, -170, 0, 74, 12, 6, 'raised')
// label(fin, 'front', 0, 1, 74, 10, 'OPEN', 6, 'ink-2')
// label(fin, 'back', 0, 1, 74, 10, 'PUSH', 6, 'ink-2')
//
// // A glass of milk.
// cyl('glass', 64, -28, 46, 38, 56, 'raised')
// cyl('glass-rim', 64, -57, 46, 40, 2, 'blue')
//
// export default { name: 'Whole milk', parts }
