// // Four eggs in a half carton, and a cracked egg in a dish showing the clear white and yellow yolk.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const carton = box('carton', 0, -14, 0, 96, 28, 96, 'line-strong')
// for (const face of ['front', 'back', 'left', 'right']) {
//   rect(carton, face, 47, 0, 2, 28, 'muted', 1, false)
//   rect(carton, face, 0, 22, 96, 2, 'muted', 1, false)
// }
// rect(carton, 'front', 20, 4, 56, 16, 'raised', 1.5)
// label(carton, 'front', 20, 6, 56, 12, 'RAW EGGS', 6)
// label(carton, 'back', 20, 6, 56, 12, '4 EGGS', 6)
// for (const [x, y] of [[14, 14], [62, 14], [14, 62], [62, 62]]) disc(carton, 'top', x, y, 20, 'muted', 1)
// label(carton, 'bottom', 0, 34, 96, 10, 'SHELL: CACO3', 6, 'ink-2')
// label(carton, 'bottom', 0, 50, 96, 10, 'WASH HANDS', 6, 'ink-2')
// box('post', 0, -36, 0, 12, 18, 12, 'line-strong')
//
// // An egg built from thin stacked slices: widest a little below the middle, narrower at the top.
// const egg = (id, x, z, base) => {
//   const n = 14
//   const h = 56
//   for (let i = 0; i < n; i++) {
//     const t = (i + 0.5) / n
//     const u = t < 0.4 ? (0.4 - t) / 0.4 : (t - 0.4) / 0.6
//     const dia = Math.max(10, Math.round(40 * Math.sqrt(1 - Math.min(1, u * u * 0.92))))
//     cyl(`${id}-${i + 1}`, x, base - (i + 0.5) * (h / n), z, dia, h / n + 0.4, 'sand', 'y', { line: false })
//   }
// }
// for (const [i, [x, z]] of [[-24, -24], [24, -24], [-24, 24], [24, 24]].entries()) egg(`egg-${i + 1}`, x, z, -20)
//
// // Cracked egg in a dish.
// cyl('dish', 96, -3, 78, 62, 6, 'blue')
// cyl('egg-white', 96, -7, 78, 46, 2, 'raised')
// cyl('yolk', 98, -10, 76, 18, 4, 'glow')
// box('shell-1', 132, -6, 50, 12, 8, 10, 'sand', { rotate: [20, 30, 0] })
// box('shell-2', 64, -5, 56, 10, 6, 8, 'sand', { rotate: [-15, 60, 10] })
//
// export default { name: 'Raw egg', parts }
