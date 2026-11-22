// // A squeeze dropper bottle of red food colouring, with two drops on the floor.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const body = box('body', 0, -50, 0, 64, 100, 44, 'raised')
// rect(body, 'front', 6, 18, 52, 62, 'red-ink', 1.5)
// disc(body, 'front', 22, 26, 20, 'raised', 2)
// label(body, 'front', 6, 50, 52, 12, 'FOOD', 8, 'raised')
// label(body, 'front', 6, 62, 52, 12, 'COLOUR', 7, 'raised')
// rect(body, 'front', 0, 88, 64, 3, 'line-strong', 1, false)
// rect(body, 'back', 8, 16, 48, 50, 'sand', 1.5)
// for (let i = 0; i < 4; i++) rect(body, 'back', 14, 24 + i * 9, i % 2 ? 26 : 36, 3, 'ink-2', 2, false)
// label(body, 'back', 0, 72, 64, 12, 'A FEW DROPS', 6)
// for (const face of ['left', 'right']) {
//   rect(body, face, 0, 18, 44, 62, 'red-ink', 1.5)
//   rect(body, face, 0, 88, 44, 3, 'line-strong', 1, false)
// }
// label(body, 'bottom', 0, 16, 64, 12, 'RED 15 ML', 6, 'muted')
// const shoulder = box('shoulder', 0, -106, 0, 50, 12, 36, 'raised')
// rect(shoulder, 'top', 0, 17, 50, 2, 'line-strong', 1, false)
// cyl('cap-base', 0, -118, 0, 30, 14, 'red')
// for (let i = 0; i < 6; i++) box('cap-rib', 0, -118, 0, i % 2 ? 31 : 3, 12, i % 2 ? 3 : 31, 'red-ink', { rotate: [0, i * 30, 0], line: false })
// cyl('nozzle-1', 0, -132, 0, 20, 14, 'red')
// cyl('nozzle-2', 0, -143, 0, 12, 10, 'red')
// cyl('nozzle-tip', 0, -151, 0, 6, 8, 'red-ink')
//
// cyl('drop-1', 58, -2, 40, 22, 4, 'red-ink')
// cyl('drop-1-top', 58, -5, 40, 12, 3, 'red')
// cyl('drop-2', 34, -2, 62, 14, 4, 'red-ink')
//
// export default { name: 'Food colouring', parts }
