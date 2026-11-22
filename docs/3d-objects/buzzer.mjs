// // #29 Active buzzer: black 12 mm can with a white seal sticker and a sound hole, 2 legs (+ is longer). Scale 6 units per mm.
// import { socketKit } from './_socket.mjs'
// const k = socketKit()
// const { parts, cyl, socket, leg } = k
// socket({ w: 100, d: 40, holes: [[-23, 0], [23, 0]], front: '+         -', back: 'BEEP 5V', bottom: 'BUZZER' })
// leg(-23, 0, -13, -32, 4)
// leg(23, 0, -13, -28, 4)
// cyl('can', 0, -28 - 27, 0, 72, 54, 'tread')
// cyl('sticker', 0, -82 - 0.75, 0, 60, 1.5, 'raised')
// cyl('hole-ring', 0, -84 - 1, 0, 18, 2, 'line-strong')
// cyl('hole', 0, -86 - 0.5, 0, 10, 1, 'ink')
// export default { name: 'Buzzer', parts }
