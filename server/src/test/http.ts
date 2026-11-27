import { type AddressInfo } from 'node:net'
import { get, type Server } from 'node:http'
import { type Express } from 'express'
import { createApp } from '../app.js'

type RequestOptions = { cookie?: string; contentType?: string; headers?: Record<string, string> }

export async function startTestServer(configure?: (app: Express) => void) {
  const app = createApp(configure)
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
      setCookies: res.headers.getSetCookie(),
      body: (text ? JSON.parse(text) : null) as unknown,
    }
  }

  function getBytes(path: string, options: RequestOptions = {}) {
    return new Promise<{ status: number; headers: Headers; bytes: Buffer }>((resolve, reject) => {
      get({ host: '127.0.0.1', port, path, headers: options.headers }, (res) => {
        const chunks: Buffer[] = []
        res.on('data', (chunk: Buffer) => chunks.push(chunk))
        res.on('error', reject)
        res.on('end', () => {
          const headers = new Headers()
          for (const [name, value] of Object.entries(res.headers)) {
            if (typeof value === 'string') headers.set(name, value)
          }
          resolve({ status: res.statusCode ?? 0, headers, bytes: Buffer.concat(chunks) })
        })
      }).on('error', reject)
    })
  }

  return {
    /** The absolute URL of a path, for requests the helpers don't cover (a streamed response). */
    url: (path: string) => `http://127.0.0.1:${port}${path}`,
    get: (path: string, options?: RequestOptions) => send('GET', path, undefined, options),
    getBytes,
    post: (path: string, body: unknown, options?: RequestOptions) => send('POST', path, body, options),
    patch: (path: string, body: unknown, options?: RequestOptions) => send('PATCH', path, body, options),
    put: (path: string, body: unknown, options?: RequestOptions) => send('PUT', path, body, options),
    delete: (path: string, options?: RequestOptions) => send('DELETE', path, undefined, options),
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  }
}
