import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { MATERIAL_VIEWS } from '../types/experiment.js'
import { PALETTE_HEX } from './palette.js'
import { renderHubView, VIEW_ANGLES } from './render.js'

// The server draws hub objects with a port of the 3D pipeline's renderer. These checks keep the two, and the
// palette, in step: the pipeline's 6 views are what gets approved, so the site must show the same drawing.
const repo = path.resolve(import.meta.dirname, '../../..')
const scripts = path.join(repo, '.claude/skills/figma-3d-object/scripts')
const seeds = path.join(repo, 'server/db/seeds')

type Core = {
  toSolids: (spec: unknown, palette: unknown) => unknown
  renderView: (solids: unknown, spec: unknown, palette: unknown, view: unknown) => { svg: string }
  DEFAULT_VIEWS: { label: string; yaw: number; pitch: number }[]
}

function clientPalette() {
  const parts = readFileSync(path.join(repo, 'client/src/three/parts.ts'), 'utf8')
  const block = parts.slice(parts.indexOf('PALETTE_TOKENS = {'), parts.indexOf('} as const'))
  const css = readFileSync(path.join(repo, 'client/src/styles/tokens-3d.css'), 'utf8')
  const root = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')))
  const hex: Record<string, string | undefined> = {}
  for (const [, key, token] of block.matchAll(/'?([\w-]+)'?\s*:\s*'(--[\w-]+)'/g))
    hex[key!] = root.match(new RegExp(`${token}:\\s*(#[0-9a-fA-F]{3,8})`))?.[1]
  return hex
}

describe('drawing hub objects', () => {
  it('uses the 3D palette of the client tokens', () => {
    expect(PALETTE_HEX).toEqual(clientPalette())
  })

  it('uses the 6 camera angles of the 3D pipeline', async () => {
    const core = (await import(pathToFileURL(path.join(scripts, 'core.mjs')).href)) as Core
    expect(core.DEFAULT_VIEWS.map((v) => ({ view: v.label.toLowerCase(), yaw: v.yaw, pitch: v.pitch }))).toEqual(
      MATERIAL_VIEWS.map((view) => ({ view, ...VIEW_ANGLES[view] })),
    )
  })

  // Every hub model in the seeds (what hub_device.model holds), by its file and position in it.
  const models = readdirSync(seeds)
    .filter((f) => f.endsWith('.sql'))
    .flatMap((f) =>
      [...readFileSync(path.join(seeds, f), 'utf8').matchAll(/\$json\$(\{"parts".*?)\$json\$/gs)].map(
        (m, i) => [`${f} #${i + 1}`, JSON.parse(m[1]!) as { parts: never[] }] as const,
      ),
    )

  it('finds the hub models in the seeds', () => {
    expect(models.length).toBeGreaterThanOrEqual(81)
  })

  it.each(models)('draws %s like the 3D pipeline, from every view', async (_name, model) => {
    const core = (await import(pathToFileURL(path.join(scripts, 'core.mjs')).href)) as Core
    const palette = { hex: PALETTE_HEX }
    const solids = core.toSolids(model, palette)
    core.DEFAULT_VIEWS.forEach((v, i) => {
      expect(renderHubView(model, MATERIAL_VIEWS[i]!), v.label).toBe(core.renderView(solids, model, palette, v).svg)
    })
  })
})
