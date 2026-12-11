import { readFileSync } from 'fs'
import { resolve } from 'path'

import { tokens } from './tokens'

// The web's single source of truth. Reading the file is not an import, so the shared-code rule still holds.
const CSS_PATH = resolve(__dirname, '../../../client/src/styles/tokens.css')
const REM_BASE_PX = 16

// Mobile groups map to the CSS prefix of their custom properties (`font` is `--text-*` on the web).
const GROUP_PREFIX = { color: 'color', space: 'space', radius: 'radius', font: 'text' } as const

function lightRootBlock(css: string): string {
  const start = css.indexOf(':root {')
  return css.slice(start, css.indexOf('\n}', start))
}

function parseCustomProperties(block: string): Map<string, string> {
  const props = new Map<string, string>()
  for (const match of block.matchAll(/^\s*--([a-z0-9-]+):\s*([^;]+);/gm)) {
    props.set(match[1], match[2].trim())
  }
  return props
}

function resolveValue(props: Map<string, string>, value: string): string {
  const reference = /^var\(--([a-z0-9-]+)\)$/.exec(value)
  if (!reference) return value
  const target = props.get(reference[1])
  if (target === undefined) throw new Error(`Unknown token reference ${value}`)
  return resolveValue(props, target)
}

function toComparable(value: string): string | number {
  const px = /^(-?[\d.]+)px$/.exec(value)
  if (px) return Number(px[1])
  const rem = /^(-?[\d.]+)rem$/.exec(value)
  if (rem) return Number(rem[1]) * REM_BASE_PX
  return value.toLowerCase()
}

const props = parseCustomProperties(lightRootBlock(readFileSync(CSS_PATH, 'utf8')))

describe('mobile tokens', () => {
  it('every mobile token equals its tokens.css value', () => {
    for (const group of Object.keys(GROUP_PREFIX) as (keyof typeof GROUP_PREFIX)[]) {
      for (const [key, actual] of Object.entries(tokens[group])) {
        const name = key === 'default' ? GROUP_PREFIX[group] : `${GROUP_PREFIX[group]}-${key}`
        const raw = props.get(name)
        if (raw === undefined) throw new Error(`--${name} is missing from tokens.css`)
        const expected = toComparable(resolveValue(props, raw))
        expect([name, typeof actual === 'string' ? actual.toLowerCase() : actual]).toEqual([name, expected])
      }
    }
  })

  it('keeps colours as hex and sizes as numbers', () => {
    for (const value of Object.values(tokens.color)) expect(value).toMatch(/^#[0-9a-f]{6}$/)
    for (const group of [tokens.space, tokens.radius, tokens.font]) {
      for (const value of Object.values(group)) expect(typeof value).toBe('number')
    }
  })
})
