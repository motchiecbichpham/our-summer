// // #39 7-segment LED display (1 digit, 0.56 inch): white body showing a lit "3." on a dark face, 10 legs in a header socket. Scale 8 units per mm.
// import { socketKit } from './_socket.mjs'
// const k = socketKit()
// const { parts, box, rect, disc, label, socket, leg } = k
// const holes = []
// for (const z of [-61, 61]) for (let i = 0; i < 5; i++) holes.push([-40 + i * 20, z])
// socket({ w: 120, d: 150, h: 12, holes, front: 'G F - A B', back: 'E D - C DP', bottom: '10 PIN' })
// for (const [x, z] of holes) leg(x, z, -11, -26, 4)
// const W = 101, D = 152
// const body = box('body', 0, -26 - 32, 0, W, 64, D, 'raised')
// rect(body, 'top', 8, 8, W - 16, D - 16, 'ink-2', 1.5)
// const lit = 'rust', dim = 'muted'
// const seg = (x, y, w, h, on) => rect(body, 'top', x, y, w, h, on ? lit : dim, 1.6, false)
// seg(30, 20, 40, 9, true)
// seg(72, 30, 9, 40, true)
// seg(72, 82, 9, 40, true)
// seg(30, 122, 40, 9, true)
// seg(20, 82, 9, 40, false)
// seg(20, 30, 9, 40, false)
// seg(30, 71, 40, 9, true)
// disc(body, 'top', 84, 128, 10, lit, 1.6, false)
// label(body, 'front', 0, 20, W, 14, '5161AS', 7)
// label(body, 'back', 0, 20, W, 14, 'COMMON -', 6, 'ink-2')
// for (const face of ['left', 'right']) rect(body, face, 8, 8, D - 16, 2, 'line-strong', 0.8, false)
// export default { name: '7-segment LED', parts }
