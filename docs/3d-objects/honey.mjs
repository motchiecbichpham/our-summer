// // A honey jar with a gingham cloth lid tied with a ribbon, and a piece of honeycomb.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const jar = box('jar', 0, -55, 0, 90, 110, 90, 'gold')
// const comb = [[0, 0], [12, 0], [24, 0], [6, 10], [18, 10]]
// rect(jar, 'front', 8, 24, 74, 60, 'raised', 1.5)
// for (const [x, y] of comb) disc(jar, 'front', 24 + x, 30 + y, 10, 'amber', 2)
// label(jar, 'front', 8, 52, 74, 14, 'HONEY', 10)
// label(jar, 'front', 8, 66, 74, 12, 'PURE', 6, 'gold')
// rect(jar, 'back', 8, 24, 74, 60, 'raised', 1.5)
// for (let i = 0; i < 3; i++) rect(jar, 'back', 16, 32 + i * 10, i % 2 ? 36 : 52, 3, 'ink-2', 2, false)
// label(jar, 'back', 8, 64, 74, 12, 'VERY DENSE', 6)
// for (const face of ['left', 'right']) for (const [x, y] of comb) disc(jar, face, 28 + x, 40 + y, 10, 'amber', 2)
// disc(jar, 'bottom', 25, 25, 40, 'amber', 1)
// label(jar, 'bottom', 0, 72, 90, 10, '500 G', 6, 'ink-2')
// box('neck', 0, -114, 0, 74, 8, 74, 'gold')
// box('lid', 0, -124, 0, 84, 12, 84, 'rust')
//
// // Gingham cloth over the lid, hanging down each side, tied with a ribbon.
// const cloth = box('cloth', 0, -133, 0, 98, 6, 98, 'red')
// for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if ((r + c) % 2 === 0) rect(cloth, 'top', 9 + c * 21, 9 + r * 21, 18, 18, 'raised', 1.5, false)
// for (const [id, x, z, w, d] of [['flap-front', 0, 48, 98, 2], ['flap-back', 0, -48, 98, 2], ['flap-left', -48, 0, 2, 94], ['flap-right', 48, 0, 2, 94]]) {
//   const flap = box(id, x, -124, z, w, 14, d, 'red')
//   const face = z > 0 ? 'front' : z < 0 ? 'back' : x > 0 ? 'right' : 'left'
//   for (let k = 0; k < 4; k++) rect(flap, face, 8 + k * 24, 2, 12, 10, 'raised', 1.5, false)
// }
// box('ribbon', 0, -122, 0, 102, 4, 102, 'red-ink')
// box('bow', 0, -122, 53, 18, 10, 4, 'red-ink')
//
// // Honeycomb piece and a drip of honey.
// const piece = box('honeycomb', 82, -7, 52, 50, 14, 40, 'amber')
// for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) disc(piece, 'top', 4 + c * 11 + (r % 2) * 5, 4 + r * 11, 9, 'gold', 1.5)
// for (const face of ['front', 'back']) for (let c = 0; c < 4; c++) disc(piece, face, 4 + c * 11, 3, 8, 'gold', 1.5)
// cyl('drip', 52, -1.5, 78, 20, 3, 'gold')
//
// export default { name: 'Honey', parts }
