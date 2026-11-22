// // A glass salt shaker with a pierced metal cap and a little pile of salt crystals.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const body = box('body', 0, -55, 0, 64, 110, 64, 'blue')
// for (const face of ['front', 'back', 'left', 'right']) {
//   rect(body, face, 4, 44, 56, 62, 'raised', 1.5)
//   for (const [x, y] of [[12, 58], [30, 72], [46, 54], [20, 90], [42, 92]]) disc(body, face, x, y, 4, 'line-strong', 1.6, false)
// }
// rect(body, 'front', 8, 12, 48, 26, 'raised', 2)
// label(body, 'front', 8, 14, 48, 12, 'SALT', 9)
// label(body, 'front', 8, 26, 48, 10, 'NACL', 6, 'ink-2')
// rect(body, 'back', 8, 12, 48, 26, 'raised', 2)
// label(body, 'back', 8, 14, 48, 10, 'TABLE', 6)
// label(body, 'back', 8, 24, 48, 10, 'SALT 250 G', 6, 'ink-2')
// disc(body, 'bottom', 17, 17, 30, 'line-strong', 1.5)
// label(body, 'bottom', 0, 50, 64, 10, 'REFILL', 6, 'muted')
//
// const cap = box('cap', 0, -120, 0, 60, 20, 60, 'line-strong')
// for (const face of ['front', 'back', 'left', 'right']) {
//   rect(cap, face, 0, 6, 60, 2, 'muted', 1, false)
//   rect(cap, face, 0, 12, 60, 2, 'muted', 1, false)
// }
// const dome = box('cap-dome', 0, -133, 0, 44, 6, 44, 'line-strong')
// for (const [x, y] of [[19, 19], [9, 9], [29, 9], [9, 29], [29, 29]]) disc(dome, 'top', x, y, 6, 'ink-2', 1)
//
// // Salt pile and loose crystals.
// cyl('pile', 60, -4, 44, 36, 8, 'raised')
// cyl('pile-top', 60, -10, 44, 22, 6, 'raised')
// box('grain-1', 86, -3, 26, 6, 6, 6, 'raised', { rotate: [0, 25, 0] })
// box('grain-2', 40, -3, 74, 6, 6, 6, 'raised', { rotate: [0, 50, 0] })
// box('grain-3', 84, -3, 66, 5, 5, 5, 'raised', { rotate: [0, 10, 0] })
//
// export default { name: 'Table salt', parts }
