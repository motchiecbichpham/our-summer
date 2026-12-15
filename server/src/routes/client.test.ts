import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { type AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import path from 'node:path'
import express from 'express'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { missingSceneNotice, serveClient } from './client.js'
import { apiNotFound, errorHandler } from './shared/errors.js'

let base = ''
let close = () => {}
let dir = ''

beforeAll(async () => {
  dir = mkdtempSync(path.join(tmpdir(), 'client-dist-'))
  writeFileSync(path.join(dir, 'index.html'), '<p>app</p>')
  writeFileSync(path.join(dir, 'embed.html'), '<p>embed</p>')
  mkdirSync(path.join(dir, 'assets'))
  writeFileSync(path.join(dir, 'assets', 'a.js'), 'console.log(1)')

  const app = express()
  app.use('/api', apiNotFound)
  app.use(serveClient(dir))
  app.use(errorHandler)
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, () => resolve(s))
  })
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  close = () => server.close()
})
afterAll(() => {
  close()
  rmSync(dir, { recursive: true, force: true })
})

describe('serving the built client', () => {
  it('serves a static asset', async () => {
    const res = await fetch(`${base}/assets/a.js`)
    expect(res.status).toBe(200)
    expect(await res.text()).toBe('console.log(1)')
  })

  it('answers a deep link with index.html', async () => {
    const res = await fetch(`${base}/experiments/mini-volcano`, { headers: { Accept: 'text/html' } })
    expect(res.status).toBe(200)
    expect(await res.text()).toContain('<p>app</p>')
  })

  it('serves the 3D embed page itself, not index.html', async () => {
    const res = await fetch(`${base}/embed.html`, { headers: { Accept: 'text/html' } })
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toMatch(/text\/html/)
    const body = await res.text()
    expect(body).toContain('<p>embed</p>')
    expect(body).not.toContain('<p>app</p>')
  })

  it('keeps the JSON 404 for an unknown API path', async () => {
    const res = await fetch(`${base}/api/nope`, { headers: { Accept: 'text/html' } })
    expect(res.status).toBe(404)
    expect(res.headers.get('content-type')).toMatch(/application\/json/)
    expect(await res.json()).toEqual({ error: { code: 'not_found', message: 'Not found', details: [] } })
  })

  it('does not answer a missing asset with HTML', async () => {
    const res = await fetch(`${base}/missing.png`, { headers: { Accept: 'image/png' } })
    expect(res.status).toBe(404)
    expect(await res.text()).not.toContain('<p>app</p>')
  })
})

describe('the startup notice for the mobile 3D bench', () => {
  it('says nothing when the built embed page is there', () => {
    expect(missingSceneNotice(dir)).toBeNull()
  })

  it('names the command to run when no client folder is set', () => {
    expect(missingSceneNotice(undefined)).toContain('npm run dev:server:mobile')
    expect(missingSceneNotice('')).toContain('npm run dev:server:mobile')
  })

  it('names the folder that has no embed page', () => {
    const empty = path.join(dir, 'assets')
    expect(missingSceneNotice(empty)).toContain(empty)
  })
})
