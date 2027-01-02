// A small dish with a heap of crushed chalk and a broken stick.
import { builder } from './kit/helpers.mjs'
const { parts, box, cyl, label } = builder()

cyl('foot', 0, -3, 0, 76, 6, 'glass')
for (let i = 0; i < 4; i++) cyl(`dish-${i}`, 0, -8 - i * 4, 0, 88 + i * 7, 4.4, 'blue', 'y', { line: false })
cyl('rim', 0, -23, 0, 116, 4, 'glass')
cyl('inside', 0, -25.4, 0, 100, 1, 'raised')
for (let i = 0; i < 7; i++) cyl(`heap-${i}`, 0, -27 - i * 5, 0, 92 - i * 13, 5.4, i % 2 ? 'raised' : 'powder', 'y', { line: false })
for (const [i, x, y, z] of [[0, 26, -38, 20], [1, -24, -40, 18], [2, -10, -52, -14], [3, 30, -36, -18], [4, 4, -50, 18]]) box(`bit-${i}`, x, y, z, 9, 8, 8, 'raised', { rotate: [20, i * 37, 15] })
cyl('stick', 30, -7, 70, 14, 44, 'raised', 'x')
cyl('stick-end', 53, -7, 70, 11, 2, 'line-strong', 'x')
label(box('tag', 0, -14, 47, 44, 12, 6, 'amber'), 'front', 0, 1, 44, 10, 'CACO3', 7)
label(box('base', 0, 0.4, 0, 54, 2, 14, 'raised', { line: false }), 'bottom', 0, 2, 54, 10, 'POWDER', 8)

export default { name: 'Crushed chalk', parts }
