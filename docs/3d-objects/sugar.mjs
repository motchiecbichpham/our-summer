// // A carton of sugar cubes with three cubes stacked beside it.
// import { builder } from './_helpers.mjs'
// const { parts, box, rect, disc, label } = builder()
//
// const carton = box('carton', 0, -60, 0, 100, 120, 50, 'blue')
// rect(carton, 'front', 0, 0, 100, 36, 'raised', 1.5)
// label(carton, 'front', 0, 6, 100, 14, 'SUGAR', 11)
// label(carton, 'front', 0, 20, 100, 12, 'SUCROSE', 7, 'ink-2')
// for (const [x, y] of [[16, 52], [40, 52], [64, 52], [28, 76], [52, 76]]) rect(carton, 'front', x, y, 20, 20, 'raised', 2)
// rect(carton, 'front', 0, 106, 100, 14, 'raised', 1.5)
// label(carton, 'front', 0, 107, 100, 12, 'CUBES', 7)
// rect(carton, 'back', 10, 14, 80, 66, 'raised', 1.5)
// for (let i = 0; i < 4; i++) rect(carton, 'back', 18, 24 + i * 10, i % 2 ? 40 : 60, 3, 'ink-2', 2, false)
// label(carton, 'back', 10, 66, 80, 10, 'C12H22O11', 7, 'ink-2')
// label(carton, 'back', 0, 92, 100, 10, 'DISSOLVES IN HOT WATER', 5, 'ink')
// for (const face of ['left', 'right']) {
//   rect(carton, face, 0, 0, 50, 36, 'raised', 1.5)
//   rect(carton, face, 15, 56, 20, 20, 'raised', 2)
//   rect(carton, face, 0, 106, 50, 14, 'raised', 1.5)
// }
// rect(carton, 'top', 0, 23, 100, 4, 'line-strong', 1, false)
// label(carton, 'top', 20, 8, 60, 10, 'OPEN HERE', 6, 'ink-2')
// label(carton, 'bottom', 0, 20, 100, 10, 'NET 1 KG', 6, 'muted')
//
// // Sugar cubes: two on the floor, one on top.
// const cubes = [
//   ['cube-1', 76, -11, 36, 0],
//   ['cube-2', 102, -11, 28, 15],
//   ['cube-3', 80, -33, 38, 25],
// ]
// for (const [id, x, y, z, ry] of cubes) {
//   const c = box(id, x, y, z, 22, 22, 22, 'raised', { rotate: [0, ry, 0] })
//   for (const face of ['front', 'top', 'right', 'left', 'back']) {
//     disc(c, face, 4, 5, 3, 'line-strong', 1, false)
//     disc(c, face, 13, 12, 3, 'line-strong', 1, false)
//   }
// }
//
// export default { name: 'Sugar', parts }
