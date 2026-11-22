// // #50 Enclosure, screws, chassis and wheels: mint acrylic plate on two yellow gear motors, black-tyred wheels, caster at the front, a sand enclosure box screwed on top. Scale 1.2 units per mm.
// import { socketKit } from './_socket.mjs'
// const k = socketKit()
// const { parts, box, cyl, rect, disc, label } = k
// const plateY = -52.5
// const plate = box('plate', 0, plateY - 3, 0, 252, 6, 180, 'mint')
// for (const [x, y] of [[20, 20], [220, 20], [20, 150], [220, 150], [120, 160]]) disc(plate, 'top', x, y, 10, 'line-strong', 1)
// for (let i = 0; i < 4; i++) rect(plate, 'top', 30 + i * 50, 168, 24, 6, 'ink-2', 1, false)
// label(plate, 'bottom', 0, 80, 252, 16, 'ROBOT CHASSIS', 8, 'ink-2')
// for (const s of [-1, 1]) {
//   const m = box('motor', s * 80, -39, -30, 84, 27, 27, 'amber')
//   label(m, 'front', 0, 8, 84, 12, 'TT', 6)
//   cyl('axle', s * 126, -39, -30, 8, 12, 'raised', 'x')
//   cyl('tyre', s * 146, -39, -30, 78, 30, 'tread', 'x')
//   cyl('hub', s * 146, -39, -30, 52, 32, 'amber', 'x')
//   cyl('hub-cap', s * 146, -39, -30, 16, 34, 'raised', 'x')
// }
// box('caster-block', 0, -42, 60, 30, 22, 30, 'line-strong')
// cyl('caster', 0, -15.5, 60, 30, 18, 'tread', 'x')
// const enc = box('enclosure', 0, plateY - 6 - 30, 10, 120, 60, 80, 'sand')
// rect(enc, 'top', 0, 0, 120, 80, 'line-strong', 0.6)
// rect(enc, 'top', 4, 4, 112, 72, 'sand', 1)
// for (const [x, y] of [[8, 8], [104, 8], [8, 64], [104, 64]]) disc(enc, 'top', x, y, 8, 'line-strong', 1.2)
// label(enc, 'top', 0, 26, 120, 16, 'OUR BOT', 9)
// for (let i = 0; i < 4; i++) rect(enc, 'front', 20 + i * 12, 16, 6, 28, 'ink-2', 1, false)
// const sw = box('switch', 40, plateY - 6 - 30, 51, 16, 12, 2, 'tread')
// rect(sw, 'front', 3, 3, 6, 6, 'raised', 1)
// label(enc, 'front', 80, 44, 36, 10, 'ON', 5, 'ink-2')
// for (const face of ['left', 'right', 'back']) rect(enc, face, 0, 10, face === 'back' ? 120 : 80, 1.5, 'line-strong', 0.8, false)
// for (const [x, z] of [[-90, 60], [90, 60], [-110, 0]]) {
//   cyl('screw', x, plateY - 6 - 2, z, 10, 4, 'line-strong')
//   cyl('screw-head-slot', x, plateY - 10 - 0.5, z, 6, 1, 'ink')
// }
// export default { name: 'Chassis, wheels, enclosure', parts }
