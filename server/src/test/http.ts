import { type AddressInfo } from 'node:net'
import { type Server } from 'node:http'
import { createApp } from '../app.js'

/** Starts the app on a random port and returns a GET helper. */
export async function startTestServer() {
  const server: Server = await new Promise((resolve) => {
    const s = createApp().listen(0, () => resolve(s))
  })
  const { port } = server.address() as AddressInfo

  return {
    async get(path: string) {
      const res = await fetch(`http://127.0.0.1:${port}${path}`)
      return { status: res.status, body: (await res.json()) as unknown }
    },
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  }
}
