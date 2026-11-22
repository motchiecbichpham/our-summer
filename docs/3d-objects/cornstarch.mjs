// // A box of cornstarch and a bowl of oobleck with a spoon standing in it.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const carton = box('carton', 0, -80, 0, 96, 160, 56, 'sand')
// rect(carton, 'front', 0, 0, 96, 42, 'green', 1.5)
// label(carton, 'front', 0, 6, 96, 14, 'CORN', 11)
// label(carton, 'front', 0, 22, 96, 14, 'STARCH', 10)
// rect(carton, 'front', 30, 70, 8, 40, 'green-3', 2)
// rect(carton, 'front', 58, 70, 8, 40, 'green-3', 2)
// rect(carton, 'front', 38, 54, 20, 52, 'glow', 2.5)
// for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) disc(carton, 'front', 41 + c * 8, 58 + r * 11, 6, 'gold', 3, false)
// label(carton, 'front', 0, 120, 96, 10, 'FINE POWDER', 6, 'ink-2')
// rect(carton, 'front', 0, 146, 96, 14, 'green', 1.5)
// rect(carton, 'back', 0, 0, 96, 42, 'green', 1.5)
// rect(carton, 'back', 10, 54, 76, 70, 'raised', 1.5)
// for (let i = 0; i < 4; i++) rect(carton, 'back', 18, 64 + i * 10, i % 2 ? 40 : 56, 3, 'ink-2', 2, false)
// label(carton, 'back', 10, 108, 76, 10, 'MIX WITH WATER', 6)
// rect(carton, 'back', 0, 146, 96, 14, 'green', 1.5)
// for (const face of ['left', 'right']) {
//   rect(carton, face, 0, 0, 56, 42, 'green', 1.5)
//   disc(carton, face, 16, 70, 24, 'glow', 2)
//   rect(carton, face, 0, 146, 56, 14, 'green', 1.5)
// }
// rect(carton, 'top', 30, 6, 36, 22, 'green', 3)
// label(carton, 'top', 30, 11, 36, 12, 'POUR', 6)
// label(carton, 'bottom', 0, 22, 96, 10, 'NET 400 G', 6, 'muted')
//
// // Bowl of oobleck: cornstarch and water.
// cyl('bowl-foot', 86, -3, 46, 40, 6, 'blue')
// cyl('bowl', 86, -16, 46, 66, 20, 'blue')
// cyl('oobleck', 86, -26.5, 46, 58, 3, 'raised')
// cyl('oobleck-lump', 74, -29, 38, 16, 4, 'raised')
// const spoon = box('spoon-handle', 100, -50, 50, 7, 54, 4, 'line-strong', { rotate: [0, 0, -25] })
// disc(spoon, 'front', 1, 4, 5, 'ink-2', 1, false)
//
// export default { name: 'Cornstarch', parts }
