// // Baking soda carton with a measuring tablespoon holding a heap of powder.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const carton = box('carton', 0, -75, 0, 110, 150, 64, 'raised')
// rect(carton, 'front', 0, 0, 110, 44, 'amber', 1.5)
// label(carton, 'front', 0, 8, 110, 16, 'BAKING', 11)
// label(carton, 'front', 0, 22, 110, 16, 'SODA', 11)
// for (const [x, y, d] of [[22, 62, 22], [50, 74, 14], [70, 58, 18], [36, 92, 12], [76, 90, 10]]) disc(carton, 'front', x, y, d, 'blue', 2)
// label(carton, 'front', 0, 118, 110, 12, 'NAHCO3', 8, 'ink-2')
// rect(carton, 'front', 0, 138, 110, 12, 'amber', 1.5)
// rect(carton, 'back', 12, 14, 86, 70, 'sand', 1.5)
// for (let i = 0; i < 5; i++) rect(carton, 'back', 20, 24 + i * 11, i % 2 ? 50 : 70, 3, 'ink-2', 2, false)
// label(carton, 'back', 0, 96, 110, 14, 'USE 2-3 TBSP', 8)
// label(carton, 'back', 0, 114, 110, 12, 'NET 500 G', 7, 'muted')
// for (const face of ['left', 'right']) {
//   rect(carton, face, 0, 0, 64, 44, 'amber', 1.5)
//   disc(carton, face, 20, 70, 24, 'blue', 2)
//   rect(carton, face, 0, 138, 64, 12, 'amber', 1.5)
// }
// rect(carton, 'top', 0, 31, 110, 2, 'line-strong', 1, false)
// rect(carton, 'top', 34, 6, 42, 24, 'amber', 3)
// label(carton, 'top', 34, 12, 42, 12, 'POUR', 6, 'ink')
// rect(carton, 'bottom', 10, 30, 90, 4, 'line-strong', 1, false)
// label(carton, 'bottom', 10, 40, 90, 12, 'LOT 2026', 6, 'muted')
//
// cyl('spoon-bowl', 110, -7, 34, 46, 14, 'blue')
// cyl('spoon-heap', 110, -17, 34, 34, 8, 'raised')
// cyl('spoon-heap-top', 110, -23, 34, 20, 6, 'raised')
// const handle = box('spoon-handle', 110, -5, 86, 14, 6, 66, 'blue')
// label(handle, 'top', 0, 22, 14, 26, 'T', 7, 'ink')
// disc(handle, 'top', 4, 54, 6, 'ink-2', 1, false)
//
// export default { name: 'Baking soda', parts }
