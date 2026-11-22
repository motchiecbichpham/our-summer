// // A spice jar of ground turmeric with a sifter cap, a heap of powder and a piece of root.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const jar = box('jar', 0, -55, 0, 60, 110, 60, 'glow')
// rect(jar, 'front', 4, 26, 52, 56, 'raised', 1.5)
// rect(jar, 'front', 14, 32, 32, 10, 'rust', 2)
// rect(jar, 'front', 18, 30, 6, 4, 'rust', 2.5)
// label(jar, 'front', 4, 46, 52, 12, 'TURMERIC', 6)
// label(jar, 'front', 4, 60, 52, 10, 'GROUND', 6, 'rust')
// rect(jar, 'front', 0, 100, 60, 3, 'gold', 1, false)
// rect(jar, 'back', 4, 26, 52, 56, 'raised', 1.5)
// for (let i = 0; i < 3; i++) rect(jar, 'back', 10, 34 + i * 9, i % 2 ? 22 : 34, 3, 'ink-2', 2, false)
// label(jar, 'back', 4, 64, 52, 10, 'RED WITH BASE', 5, 'rust')
// for (const face of ['left', 'right']) {
//   rect(jar, face, 4, 26, 52, 56, 'raised', 1.5)
//   label(jar, face, 4, 46, 52, 12, 'SPICE', 7, 'rust')
//   rect(jar, face, 0, 100, 60, 3, 'gold', 1, false)
// }
// disc(jar, 'bottom', 15, 15, 30, 'gold', 1)
// label(jar, 'bottom', 0, 48, 60, 10, '40 G', 6, 'ink-2')
// const lid = box('lid', 0, -118, 0, 64, 16, 64, 'rust')
// for (const face of ['front', 'back', 'left', 'right']) for (let k = 0; k < 5; k++) rect(lid, face, 6 + k * 12, 3, 3, 10, 'red-ink', 2, false)
// const sifter = box('sifter', 0, -129, 0, 50, 6, 50, 'raised')
// for (const [x, y] of [[22, 22], [12, 12], [32, 12], [12, 32], [32, 32]]) disc(sifter, 'top', x, y, 6, 'ink-2', 1)
//
// // Powder heap and a piece of turmeric root.
// cyl('heap', 62, -4, 44, 42, 8, 'glow')
// cyl('heap-mid', 62, -10, 44, 28, 6, 'glow')
// cyl('heap-top', 62, -15, 44, 14, 4, 'glow')
// const root = box('root', 94, -7, 14, 34, 14, 14, 'rust', { rotate: [0, 30, 0] })
// for (const face of ['front', 'back', 'top']) for (let k = 0; k < 3; k++) rect(root, face, 8 + k * 9, 0, 2, 14, 'red-ink', 1.5, false)
// box('root-knob', 104, -18, 20, 12, 10, 10, 'rust', { rotate: [0, 30, 15] })
// const cut = box('root-cut', 78.5, -7, 5, 2, 12, 12, 'glow', { rotate: [0, 30, 0], line: false })
// void cut
//
// export default { name: 'Turmeric', parts }
