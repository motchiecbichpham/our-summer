// // A tall dish soap bottle with a push-pull cap and a little foam at its foot.
// import { builder } from './_helpers.mjs'
// const { parts, box, cyl, rect, disc, label } = builder()
//
// const body = box('body', 0, -85, 0, 84, 170, 48, 'mint')
// rect(body, 'front', 8, 40, 68, 92, 'raised', 1.5)
// for (const [x, y, d] of [[16, 48, 18], [38, 56, 12], [52, 46, 16], [26, 68, 10]]) disc(body, 'front', x, y, d, 'blue', 2)
// label(body, 'front', 8, 90, 68, 14, 'DISH', 10)
// label(body, 'front', 8, 104, 68, 14, 'SOAP', 10)
// rect(body, 'front', 30, 122, 24, 4, 'green-3', 2, false)
// rect(body, 'front', 0, 150, 84, 3, 'green-3', 1, false)
// rect(body, 'back', 10, 30, 64, 80, 'raised', 1.5)
// for (let i = 0; i < 5; i++) rect(body, 'back', 18, 40 + i * 10, i % 2 ? 36 : 48, 3, 'ink-2', 2, false)
// label(body, 'back', 10, 94, 64, 12, 'A LITTLE', 7)
// label(body, 'back', 10, 120, 64, 12, '500 ML', 7, 'green-3')
// for (const face of ['left', 'right']) {
//   rect(body, face, 10, 20, 28, 130, 'green', 1.5)
//   rect(body, face, 0, 150, 48, 3, 'green-3', 1, false)
// }
// rect(body, 'bottom', 10, 10, 64, 28, 'green', 1.5)
// label(body, 'bottom', 10, 18, 64, 12, 'RECYCLE', 6, 'green-3')
// const shoulder = box('shoulder', 0, -178, 0, 64, 16, 40, 'mint')
// rect(shoulder, 'front', 0, 12, 64, 2, 'green-3', 1, false)
// cyl('neck', 0, -192, 0, 30, 14, 'green-3')
// cyl('cap', 0, -206, 0, 24, 16, 'green-2')
// cyl('cap-pull', 0, -218, 0, 12, 10, 'raised')
//
// cyl('foam-1', 56, -8, 34, 30, 16, 'blue')
// cyl('foam-1-top', 56, -19, 34, 18, 8, 'raised')
// cyl('foam-2', 30, -6, 46, 18, 12, 'raised')
//
// export default { name: 'Dish soap', parts }
