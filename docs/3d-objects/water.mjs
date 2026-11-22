// // A water jug with a handle at the back, and a water drop beside it.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const body = box('body', 0, -80, 0, 84, 160, 84, 'blue')
// rect(body, 'front', 8, 18, 68, 50, 'raised', 1.5)
// disc(body, 'front', 33, 22, 18, 'glass', 2)
// label(body, 'front', 8, 42, 68, 12, 'WATER', 9)
// label(body, 'front', 8, 54, 68, 10, 'H2O', 7, 'ink-2')
// for (const face of ['front', 'back', 'left', 'right']) {
//   rect(body, face, 0, 96, 84, 4, 'glass', 2, false)
//   rect(body, face, 0, 110, 84, 4, 'glass', 2, false)
//   rect(body, face, 0, 150, 84, 3, 'line-strong', 1, false)
// }
// rect(body, 'back', 10, 128, 64, 14, 'raised', 1.5)
// label(body, 'back', 10, 129, 64, 12, 'STILL 1.5 L', 6)
// for (const face of ['left', 'right']) {
//   rect(body, face, 14, 22, 56, 50, 'raised', 1.5)
//   label(body, face, 14, 34, 56, 12, 'SOLVENT', 7, 'glass')
//   label(body, face, 14, 48, 56, 10, 'FREEZES 0 C', 6, 'ink-2')
// }
// disc(body, 'bottom', 22, 22, 40, 'line-strong', 1)
// label(body, 'bottom', 0, 68, 84, 10, 'RECYCLE', 6, 'muted')
//
// // Handle on the back.
// box('handle-top', 0, -140, -52, 22, 10, 24, 'blue')
// const grip = box('handle-grip', 0, -110, -62, 22, 70, 10, 'blue')
// for (let i = 0; i < 4; i++) rect(grip, 'back', 3, 14 + i * 12, 16, 3, 'glass', 1.5, false)
// box('handle-bottom', 0, -80, -52, 22, 10, 24, 'blue')
//
// const shoulder = box('shoulder', 0, -167, 0, 64, 14, 64, 'blue')
// rect(shoulder, 'top', 0, 0, 64, 2, 'glass', 1, false)
// cyl('neck', 0, -180, 0, 30, 12, 'blue')
// cyl('cap', 0, -194, 0, 36, 16, 'glass')
// cyl('cap-top', 0, -204, 0, 24, 4, 'raised')
//
// // A water drop: wide at the bottom, pointed at the top.
// ;[24, 30, 30, 26, 20, 14, 8, 4].forEach((dia, i) => cyl(`drop-${i + 1}`, 76, -3 - i * 6, 56, dia, 6, 'glass', 'y', { line: i === 0 || i === 7 ? true : false }))
//
// export default { name: 'Water', parts }
