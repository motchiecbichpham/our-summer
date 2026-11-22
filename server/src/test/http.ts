import { type AddressInfo } from 'node:net'
import { type Server } from 'node:http'
import { type Express } from 'express'
import { createApp } from '../app.js'

type RequestOptions = { cookie?: string; contentType?: string; headers?: Record<string, string> }

/** Starts the app on a random port and returns request helpers. `configure` can add test-only routes. */
export async function startTestServer(configure?: (app: Express) => void) {
  const app = createApp()
  configure?.(app)
  const server: Server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s))
  })
  const { port } = server.address() as AddressInfo

  async function send(method: string, path: string, body: unknown, options: RequestOptions = {}) {
    const headers: Record<string, string> = { ...options.headers }
    if (options.cookie) headers.cookie = options.cookie
    if (body !== undefined) headers['content-type'] = options.contentType ?? 'application/json'
    const res = await fetch(`http://127.0.0.1:${port}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    })
    const text = await res.text()
    return {
      status: res.status,
      headers: res.headers,
      /** Every Set-Cookie header. */
      setCookies: res.headers.getSetCookie(),
      body: (text ? JSON.parse(text) : null) as unknown,
    }
  }

  return {
    get: (path: string, options?: RequestOptions) => send('GET', path, undefined, options),
    post: (path: string, body: unknown, options?: RequestOptions) => send('POST', path, body, options),
    patch: (path: string, body: unknown, options?: RequestOptions) => send('PATCH', path, body, options),
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  }
}
