// // #26 4x4 membrane keypad: 16 keys (digits, A-D, * and #), flat ribbon tail with an 8-pin connector. Scale 3 units per mm.
// import { builder } from './_helpers.mjs'
// const { parts, box, rect, disc, label } = builder()
// const W = 207, D = 228
// const pad = box('pad', 0, -4, 0, W, 8, D, 'sand')
// const keys = ['1', '2', '3', 'A', '4', '5', '6', 'B', '7', '8', '9', 'C', '*', '0', '#', 'D']
// keys.forEach((t, i) => {
//   const c = i % 4, r = Math.floor(i / 4)
//   const color = c === 3 ? 'amber' : t === '*' || t === '#' ? 'blue' : 'raised'
//   const key = box('key', -75 + c * 50, -8 - 3, -60 + r * 50, 40, 6, 40, color)
//   label(key, 'top', 0, 8, 40, 24, t, 14)
// })
// rect(pad, 'top', 6, 6, W - 12, 2, 'line-strong', 1, false)
// label(pad, 'top', 0, D - 18, W, 12, 'KEYPAD 4X4', 6, 'ink-2')
// label(pad, 'bottom', 0, D / 2 - 10, W, 14, 'ADHESIVE BACK', 7, 'ink-2')
// rect(pad, 'bottom', 20, 20, W - 40, D - 40, 'raised', 1)
// const tail = box('ribbon', 0, -2, -D / 2 - 45, 60, 4, 90, 'ink-2')
// for (let i = 0; i < 8; i++) rect(tail, 'top', 4 + i * 7, 2, 3, 86, 'line-strong', 1, false)
// const plug = box('connector', 0, -7, -D / 2 - 100, 66, 14, 20, 'tread')
// for (let i = 0; i < 8; i++) disc(plug, 'back', 3 + i * 7.6, 4, 5, 'ink', 1, false)
// label(plug, 'top', 0, 4, 66, 12, 'R1-R4 C1-C4', 5, 'muted')
// export default { name: '4x4 keypad', parts }
