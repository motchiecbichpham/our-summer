// // A square glass bottle of white vinegar with a gold screw cap.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const body = box('body', 0, -80, 0, 76, 160, 76, 'blue')
// rect(body, 'front', 0, 46, 76, 70, 'sand', 1.5)
// rect(body, 'front', 0, 46, 76, 14, 'rust', 2)
// label(body, 'front', 0, 66, 76, 16, 'VINEGAR', 9)
// label(body, 'front', 0, 84, 76, 12, '5% ACID', 7, 'ink-2')
// disc(body, 'front', 30, 98, 14, 'rust', 2)
// rect(body, 'front', 0, 150, 76, 3, 'line-strong', 1, false)
// rect(body, 'back', 0, 46, 76, 70, 'sand', 1.5)
// for (let i = 0; i < 4; i++) rect(body, 'back', 12, 56 + i * 10, i % 2 ? 34 : 52, 3, 'ink-2', 2, false)
// label(body, 'back', 0, 100, 76, 12, 'WHITE 1 L', 7)
// for (const face of ['left', 'right']) {
//   rect(body, face, 0, 46, 76, 70, 'sand', 1.5)
//   rect(body, face, 0, 46, 76, 14, 'rust', 2)
//   rect(body, face, 0, 150, 76, 3, 'line-strong', 1, false)
// }
// disc(body, 'bottom', 18, 18, 40, 'line-strong', 1)
// label(body, 'bottom', 0, 32, 76, 12, 'GLASS', 6, 'ink-2')
// box('shoulder-1', 0, -168, 0, 60, 16, 60, 'blue')
// box('shoulder-2', 0, -182, 0, 40, 12, 40, 'blue')
// cyl('neck', 0, -198, 0, 26, 22, 'blue')
// cyl('cap', 0, -214, 0, 32, 18, 'gold')
// cyl('cap-top', 0, -225, 0, 24, 4, 'amber')
//
// export default { name: 'Vinegar', parts }
