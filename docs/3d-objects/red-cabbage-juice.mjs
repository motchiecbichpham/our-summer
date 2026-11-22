// // A jar of purple red-cabbage juice and a test-tube rack showing its colours: pink in acid, green in base.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const jar = box('jar', 0, -60, 0, 70, 120, 70, 'violet')
// rect(jar, 'front', 6, 26, 58, 62, 'raised', 1.5)
// disc(jar, 'front', 23, 30, 24, 'violet', 2)
// for (let i = 0; i < 3; i++) rect(jar, 'front', 34, 34 + i * 6, 2, 4, 'ink-2', 2.5, false)
// label(jar, 'front', 6, 58, 58, 10, 'CABBAGE', 7)
// label(jar, 'front', 6, 68, 58, 12, 'JUICE', 9)
// label(jar, 'front', 0, 98, 70, 10, 'PH TEST', 6, 'ink-2')
// rect(jar, 'back', 8, 26, 54, 62, 'raised', 1.5)
// for (let i = 0; i < 3; i++) rect(jar, 'back', 14, 34 + i * 10, i % 2 ? 26 : 40, 3, 'ink-2', 2, false)
// label(jar, 'back', 8, 66, 54, 10, 'PINK = ACID', 5, 'red-ink')
// label(jar, 'back', 8, 76, 54, 10, 'GREEN = BASE', 5, 'green-3')
// for (const face of ['left', 'right']) {
//   rect(jar, face, 0, 26, 70, 62, 'raised', 1.5)
//   disc(jar, face, 23, 35, 24, 'violet', 2)
// }
// disc(jar, 'bottom', 20, 20, 30, 'line-strong', 1)
// label(jar, 'bottom', 0, 56, 70, 10, 'FRIDGE 3 DAYS', 5, 'muted')
// const lid = box('lid', 0, -126, 0, 74, 12, 74, 'green-3')
// for (const face of ['front', 'back', 'left', 'right']) for (let k = 0; k < 5; k++) rect(lid, face, 7 + k * 14, 3, 3, 6, 'green-2', 2, false)
// disc(lid, 'top', 27, 27, 20, 'green-2', 1.5)
//
// // Test-tube rack: acid (pink), neutral (purple), base (green).
// const base = box('rack-base', 96, -4, 56, 96, 8, 30, 'sand')
// label(base, 'front', 0, 0, 96, 8, 'ACID       BASE', 5, 'ink-2')
// const top = box('rack-top', 96, -50, 56, 96, 8, 30, 'sand')
// label(top, 'front', 0, 0, 96, 8, 'CABBAGE TEST', 5, 'ink-2')
// for (const x of [6, 86]) disc(top, 'top', x, 12, 5, 'line-strong', 1)
// for (const [id, x] of [['rack-post-l', 51], ['rack-post-r', 141]]) {
//   const post = box(id, x, -27, 56, 6, 38, 24, 'sand')
//   rect(post, x < 96 ? 'left' : 'right', 4, 6, 16, 26, 'raised', 1.5)
// }
// for (const [i, color] of ['red', 'violet', 'green-3'].entries()) {
//   const x = 70 + i * 26
//   cyl(`tube-${i + 1}-glass`, x, -48, 56, 16, 36, 'blue')
//   cyl(`tube-${i + 1}-liquid`, x, -18, 56, 16, 24, color)
//   cyl(`tube-${i + 1}-rim`, x, -67, 56, 19, 3, 'raised')
// }
//
// export default { name: 'Red cabbage juice', parts }
