#!/usr/bin/env node
// Renders each cover scene with the 3D object pipeline (front view only) and frames it as a 1280x720 cover SVG.
// Usage: node docs/life-science/covers/build.mjs <scratch dir>
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repo = join(here, '../../..')
const scratch = process.argv[2]
if (!scratch) throw new Error('Usage: build.mjs <scratch dir>')

const css = readFileSync(join(repo, 'client/src/styles/tokens.css'), 'utf8')
const root = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')))
const hex = (token) => root.match(new RegExp(`${token}:\\s*(#[0-9a-fA-F]{3,8})`))[1]

const SLUGS = ['how-a-seed-grows', 'where-animals-live', 'how-your-heart-pumps', 'caterpillar-to-butterfly']
for (const slug of SLUGS) {
  const out = join(scratch, slug)
  mkdirSync(out, { recursive: true })
  execFileSync('node', [join(repo, '.claude/skills/figma-3d-object/scripts/render.mjs'), join(here, `${slug}.mjs`), out])
  const front = readdirSync(out).find((f) => f.endsWith('-front.svg'))
  const svg = readFileSync(join(out, front), 'utf8')
  const inner = svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>'))
  const cover =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">` +
    `<defs><pattern id="dots" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="16" cy="16" r="1.6" fill="${hex('--color-line-strong')}"/></pattern></defs>` +
    `<rect width="1280" height="720" fill="${hex('--color-raised')}"/><rect width="1280" height="720" fill="url(#dots)"/>` +
    `<svg x="0" y="0" width="1280" height="720" viewBox="-640 -360 1280 720">${inner}</svg></svg>\n`
  writeFileSync(join(here, `${slug}.svg`), cover)
  console.log(`${slug}.svg ${cover.length} bytes`)
}
