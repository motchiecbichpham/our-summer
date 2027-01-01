import { tokens, type ColorName } from './tokens'

const AA_TEXT = 4.5

const channel = (value: number) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

const PAGES: ColorName[] = ['surface', 'bg']
const PAIRS: [ColorName, ColorName][] = [
  ...PAGES.flatMap((page) => (['ink', 'body', 'muted', 'purple-ink', 'danger'] as const).map((text): [ColorName, ColorName] => [text, page])),
  ['sun-ink', 'sun-soft'],
  ['coral-ink', 'coral-soft'],
  ['purple-ink', 'purple-soft'],
  ['green-ink', 'green-soft'],
  ['sky-ink', 'sky-soft'],
  ['ink', 'sun'],
  ['surface', 'purple'],
]

describe('tokens', () => {
  it('keeps every colour as a six-digit hex', () => {
    for (const value of Object.values(tokens.color)) expect(value).toMatch(/^#[0-9a-f]{6}$/)
  })

  it.each(PAIRS)('%s is readable on %s (AA)', (text, background) => {
    expect(contrast(tokens.color[text], tokens.color[background])).toBeGreaterThanOrEqual(AA_TEXT)
  })
})
