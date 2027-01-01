import { describe, expect, it } from 'vitest'
import { PALETTE_TOKENS } from '../three/parts'
import interfaceCss from './tokens.css?raw'
import sceneCss from './tokens-3d.css?raw'

// The interface palette (tokens.css) and the 3D palette (tokens-3d.css) are separate: recolouring the interface must
// not repaint the 3D objects, nor the bench the mobile app embeds.

type Tokens = Record<string, string>

/** The declarations of the first block whose selector is exactly `selector`. */
function block(css: string, selector: string): Tokens {
  const start = css.indexOf(`${selector} {`)
  if (start === -1) throw new Error(`No ${selector} block`)
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start))
  return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
}

const DARK = ":root[data-theme='dark']"
const SYSTEM_DARK = ':root:not([data-theme])'
const ui = interfaceCss
const scene = sceneCss
const light = block(ui, ':root')
const themes: [string, Tokens][] = [
  ['light', light],
  ['dark', { ...light, ...block(ui, DARK) }],
]

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const MIN_CONTRAST = 4.5
const TONES = ['sun', 'coral', 'purple', 'green', 'sky'] as const

/** Text token, and what it is written on. */
const PAIRS: [string, string][] = [
  ...['ink', 'body', 'muted', 'danger'].flatMap((text): [string, string][] => [
    [text, 'surface'],
    [text, 'bg'],
  ]),
  ...TONES.flatMap((tone): [string, string][] => [
    [`${tone}-ink`, `${tone}-soft`],
    [`${tone}-ink`, 'surface'],
    ['ink', `${tone}-soft`],
    ['body', `${tone}-soft`],
  ]),
  ['danger', 'coral-soft'],
  ['sky-ink', 'sky'],
  ['ink', 'sky'],
  ['body', 'track'],
  ['on-sun', 'sun'],
  ['on-solid', 'purple'],
]

describe('the interface palette', () => {
  it.each(themes)('keeps text readable in the %s theme', (_name, tokens) => {
    const failing = PAIRS.map(([text, on]) => ({
      pair: `${text} on ${on}`,
      ratio: contrast(tokens[`--color-${text}`], tokens[`--color-${on}`]),
    })).filter(({ ratio }) => !(ratio >= MIN_CONTRAST))
    expect(failing).toEqual([])
  })

  it('uses the same dark values for the toggle and for the system setting', () => {
    expect(block(ui, SYSTEM_DARK)).toEqual(block(ui, DARK))
    expect(block(scene, SYSTEM_DARK)).toEqual(block(scene, DARK))
  })
})

describe('the 3D palette', () => {
  it('holds every colour the 3D models read', () => {
    const tokens = block(scene, ':root')
    for (const name of Object.values(PALETTE_TOKENS)) {
      expect(name).toMatch(/^--color-3d-/)
      expect(tokens[name], name).toMatch(/^#[0-9a-f]{6}$/)
    }
  })
})
