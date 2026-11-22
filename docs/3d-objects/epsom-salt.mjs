// // A resealable pouch of Epsom salt and a cluster of needle crystals grown in a dish.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const pouch = box('pouch', 0, -75, 0, 96, 150, 40, 'mint')
// rect(pouch, 'front', 0, 6, 96, 2, 'green-3', 1, false)
// rect(pouch, 'front', 0, 20, 96, 52, 'raised', 1.5)
// label(pouch, 'front', 0, 24, 96, 14, 'EPSOM', 10)
// label(pouch, 'front', 0, 38, 96, 14, 'SALT', 10)
// label(pouch, 'front', 0, 56, 96, 12, 'MGSO4', 7, 'green-3')
// for (const [x, h] of [[30, 34], [40, 46], [50, 38], [60, 42]]) rect(pouch, 'front', x, 128 - h, 4, h, 'green-3', 2)
// rect(pouch, 'back', 0, 6, 96, 2, 'green-3', 1, false)
// rect(pouch, 'back', 10, 20, 76, 70, 'raised', 1.5)
// for (let i = 0; i < 5; i++) rect(pouch, 'back', 18, 30 + i * 10, i % 2 ? 40 : 58, 3, 'ink-2', 2, false)
// label(pouch, 'back', 10, 100, 76, 10, 'CRYSTAL GARDEN', 6, 'green-3')
// for (const face of ['left', 'right']) {
//   rect(pouch, face, 8, 0, 24, 150, 'green', 1.5)
//   rect(pouch, face, 0, 6, 40, 2, 'green-3', 1, false)
// }
// rect(pouch, 'bottom', 0, 16, 96, 8, 'green', 1.5)
// label(pouch, 'bottom', 0, 26, 96, 10, 'NET 1 KG', 6, 'green-3')
// const seal = box('seal', 0, -153, 0, 96, 8, 16, 'green-2')
// rect(seal, 'top', 0, 7, 96, 2, 'green-3', 1, false)
// disc(seal, 'front', 44, 1, 6, 'raised', 1)
//
// // Needle crystals in a shallow dish.
// cyl('dish', 84, -4, 58, 50, 8, 'blue')
// cyl('dish-crust', 84, -9, 58, 40, 3, 'raised')
// const needles = [
//   [84, 58, 0, 0, 'raised', 50],
//   [74, 54, 18, 6, 'blue', 40],
//   [94, 60, -16, -8, 'raised', 44],
//   [82, 70, 6, 18, 'blue', 36],
//   [88, 48, -8, -16, 'raised', 38],
// ]
// needles.forEach(([x, z, rz, rx, color, h], i) => box(`needle-${i + 1}`, x, -8 - h / 2, z, 6, h, 6, color, { rotate: [rx, i * 20, rz] }))
//
// export default { name: 'Epsom salt', parts }
