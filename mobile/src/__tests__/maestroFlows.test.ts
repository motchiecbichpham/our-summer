import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

// js-yaml is already installed through Jest's dependencies; it ships no types here.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { loadAll } = require('js-yaml') as { loadAll: (text: string) => unknown[] }

const ROOT = join(__dirname, '..', '..', '.maestro')
const FLOWS = [...readdirSync(ROOT).filter((f) => f.endsWith('.yaml')).map((f) => join(ROOT, f)), join(ROOT, 'subflows', 'sign-up.yaml')]

describe('Maestro flows', () => {
  test.each(FLOWS)('%s parses as a header and a list of commands', (file) => {
    const [header, commands] = loadAll(readFileSync(file, 'utf8')) as [{ appId?: string }, unknown[]]
    expect(header.appId).toBe('com.oursummer.app')
    expect(Array.isArray(commands)).toBe(true)
    expect(commands.length).toBeGreaterThan(0)
  })

  test('the four flows named in the spec exist', () => {
    const names = readdirSync(ROOT).filter((f) => f.endsWith('.yaml'))
    expect(names.sort()).toEqual(['ai-lesson.yaml', 'language-switch.yaml', 'lab-practice.yaml', 'sign-in.yaml'].sort())
  })
})
