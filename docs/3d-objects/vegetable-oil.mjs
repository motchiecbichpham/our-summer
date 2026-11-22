// // A tall bottle of vegetable oil with a sunflower label, and an oil drop beside it.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const body = box('body', 0, -90, 0, 72, 180, 56, 'amber')
// rect(body, 'front', 0, 30, 72, 3, 'gold', 1, false)
// rect(body, 'front', 0, 46, 72, 3, 'gold', 1, false)
// rect(body, 'front', 6, 60, 60, 74, 'raised', 1.5)
// disc(body, 'front', 20, 64, 32, 'glow', 2)
// disc(body, 'front', 28, 72, 16, 'rust', 2.5)
// label(body, 'front', 6, 102, 60, 12, 'VEGETABLE', 7)
// label(body, 'front', 6, 114, 60, 14, 'OIL', 10)
// rect(body, 'front', 0, 170, 72, 3, 'gold', 1, false)
// rect(body, 'back', 8, 60, 56, 74, 'raised', 1.5)
// for (let i = 0; i < 4; i++) rect(body, 'back', 14, 70 + i * 10, i % 2 ? 28 : 42, 3, 'ink-2', 2, false)
// label(body, 'back', 8, 114, 56, 10, 'FLOATS ON WATER', 5)
// for (const face of ['left', 'right']) {
//   rect(body, face, 0, 30, 56, 3, 'gold', 1, false)
//   rect(body, face, 0, 46, 56, 3, 'gold', 1, false)
//   rect(body, face, 6, 60, 44, 74, 'raised', 1.5)
//   disc(body, face, 14, 80, 28, 'glow', 2)
//   rect(body, face, 0, 170, 56, 3, 'gold', 1, false)
// }
// disc(body, 'bottom', 21, 13, 30, 'gold', 1)
// label(body, 'bottom', 0, 44, 72, 10, '1 L', 6, 'muted')
// const shoulder = box('shoulder', 0, -187, 0, 56, 14, 44, 'amber')
// rect(shoulder, 'front', 0, 10, 56, 2, 'gold', 1, false)
// cyl('neck', 0, -201, 0, 26, 14, 'amber')
// cyl('cap', 0, -215, 0, 32, 14, 'green-3')
// cyl('spout', 0, -226, 0, 10, 8, 'green-2')
//
// // An oil drop.
// ;[22, 28, 28, 24, 18, 12, 6].forEach((dia, i) => cyl(`drop-${i + 1}`, 66, -3 - i * 6, 46, dia, 6, 'glow', 'y', { line: i === 0 || i === 6 }))
//
// export default { name: 'Vegetable oil', parts }
