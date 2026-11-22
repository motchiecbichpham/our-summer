// // #28 RGB LED: milky 5 mm LED with 4 legs (R, common -, G, B), coloured dots on the socket.
// import { ledPart } from './_led.mjs'
// const k = ledPart({ legs: [[-30, 50], [-10, 58], [10, 50], [30, 50]], body: 'raised', tip: 'glass', front: 'R  -  G  B', back: 'COMMON CATHODE', bottom: 'RGB 5MM' })
// const sock = k.parts.find((p) => p.id === 'socket')
// for (const [i, c] of ['red-ink', 'ink-2', 'green-3', 'glass'].entries()) k.disc(sock, 'top', 45 - 30 + i * 20 - 4, 30, 8, c, 1)
// export default { name: 'RGB LED', parts: k.parts }
