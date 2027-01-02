#!/usr/bin/env node
// Renders an Our Summer 3D object spec (see ../spec.md) to one SVG per camera view,
// a preview.html, and (for specs with markers) a markers.html.
// Usage: node render.mjs <spec.mjs|spec.json> <outDir>
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, resolve, join, extname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { toSolids, renderView, DEFAULT_VIEWS, MARKER_VIEWS } from './core.mjs'
import { checkSim, loadSim } from './sim.mjs'

const here = dirname(fileURLToPath(import.meta.url))

function findRepo() {
  for (let dir = here; dir !== dirname(dir); dir = dirname(dir)) {
    if (existsSync(join(dir, 'client/src/three/parts.ts'))) return dir
  }
  for (let dir = process.cwd(); dir !== dirname(dir); dir = dirname(dir)) {
    if (existsSync(join(dir, 'client/src/three/parts.ts'))) return dir
  }
  throw new Error('Cannot find the repo (client/src/three/parts.ts). Run from inside our-summer.')
}

// Palette keys and their CSS tokens come from parts.ts; hex values from the light theme in tokens-3d.css.
function loadPalette(repo) {
  const parts = readFileSync(join(repo, 'client/src/three/parts.ts'), 'utf8')
  const block = parts.slice(parts.indexOf('PALETTE_TOKENS = {'), parts.indexOf('} as const'))
  const tokens = {}
  for (const m of block.matchAll(/'?([\w-]+)'?\s*:\s*'(--[\w-]+)'/g)) tokens[m[1]] = m[2]
  const css = readFileSync(join(repo, 'client/src/styles/tokens-3d.css'), 'utf8')
  const root = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')))
  const hex = {}
  for (const [key, token] of Object.entries(tokens)) {
    const m = root.match(new RegExp(`${token}:\\s*(#[0-9a-fA-F]{3,8})`))
    if (!m) throw new Error(`Token ${token} (palette key "${key}") has no hex in the :root block of tokens-3d.css`)
    hex[key] = m[1]
  }
  return { tokens, hex }
}

async function main() {
  const [specPath, outDir] = process.argv.slice(2)
  if (!specPath || !outDir) {
    console.error('Usage: node render.mjs <spec.mjs|spec.json> <outDir>')
    process.exit(1)
  }
  const abs = resolve(specPath)
  const spec = extname(abs) === '.json' ? JSON.parse(readFileSync(abs, 'utf8')) : (await import(pathToFileURL(abs).href)).default
  if (!spec?.name || !Array.isArray(spec.parts)) throw new Error('Spec needs a name and a parts array')
  const palette = loadPalette(findRepo())
  const solids = toSolids(spec, palette)
  const designDefs = spec.views ?? DEFAULT_VIEWS
  const markerDefs = spec.markers?.length ? (spec.markerViews ?? MARKER_VIEWS).map((v) => ({ ...v, markers: true })) : []
  const views = designDefs.map((v) => ({ ...v, ...renderView(solids, spec, palette, v) }))
  const markerViews = markerDefs.map((v) => ({ ...v, ...renderView(solids, spec, palette, v) }))
  mkdirSync(outDir, { recursive: true })
  const slug = spec.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  for (const v of [...views, ...markerViews]) writeFileSync(join(outDir, `${slug}-${v.label.toLowerCase().replace(/\s+/g, '-')}.svg`), v.svg)
  const page = (title, vs) =>
    `<!doctype html><meta charset="utf-8"><title>${title}</title><body style="margin:0;padding:24px;background:${palette.hex.raised};font:12px monospace;display:flex;flex-wrap:wrap;gap:24px">` +
    vs.map((v) => `<figure style="margin:0">${v.svg}<figcaption>${v.label}</figcaption></figure>`).join('') +
    '</body>'
  writeFileSync(join(outDir, 'preview.html'), page(spec.name, views))
  if (markerViews.length) writeFileSync(join(outDir, 'markers.html'), page(`${spec.name} markers`, markerViews))
  const count = views.reduce((s, v) => s + (v.svg.match(/<path|<text/g) ?? []).length, 0)
  // Simulation check (sim file next to the spec). Problems are reported here and enforced by hub-seed.mjs.
  const { path: simPath, sim } = loadSim(abs)
  const check = checkSim(spec, sim)
  console.log(JSON.stringify({
    outDir: resolve(outDir),
    views: [...views, ...markerViews].map((v) => `${v.label} ${v.width}x${v.height}`),
    elements: count,
    simulation: {
      simFile: sim ? simPath : null,
      ...check.summary,
      errors: check.errors,
      warnings: check.warnings,
      unverified: check.unverified,
    },
  }, null, 2))
}

main().catch((e) => {
  console.error('Error:', e.message)
  process.exit(1)
})
