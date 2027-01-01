// The mobile app reads client/src only through src/shared/index.ts. This test walks the import graph of every
// allow-listed client module and checks it stays pure: no module outside the list, no package, no DOM, no three.js.
import fs from 'node:fs'
import path from 'node:path'

const CLIENT_SRC = path.resolve(__dirname, '../../../client/src')
const SHARED_INDEX = path.resolve(__dirname, 'index.ts')

const ALLOW_LIST = [
  'api/types',
  'api/errors',
  'i18n/messages',
  'i18n/languages',
  'components/simulation/simulation',
  'three/kitSlugs',
  'components/lab/practice/labBench',
  'components/aiBasics/aiRules',
  'components/aiBasics/aiBoard',
  'components/aiBasics/aiFeedback',
  'components/aiBasics/aiSync',
  'api/aiSave',
  'lib/aiText',
  'lib/aiPracticeRun',
  'lib/exerciseQuiz',
  'lib/exerciseText',
  'lib/syncLimits',
  'components/simulation/activeTimer',
  'auth/signInForm',
  'lib/pagination',
  'lib/paths',
  'lib/ageGroups',
  'lib/homeSuggestion',
  'lib/labText',
  'lib/recallRules',
  'components/stars/starRules',
  'lib/safeNext',
  'auth/authErrorView',
  'components/practice/practiceDisplay',
  'components/stars/starDisplay',
  'lib/profileRules',
  'auth/beforeSignOut',
  'three/lab/benchTypes',
  'embed/bridge',
  'api/labSave',
  'components/lab/practice/benchSync',
  'components/lab/practice/labText',
  'components/lab/practice/labPracticeRules',
  'components/lab/practice/labDrag',
  'components/coach/coach',
  'components/coach/labCoach',
  'components/coach/labCoachText',
]

const FORBIDDEN = [`from 'react-dom'`, `from 'three'`, 'window.', 'document.', 'localStorage']

// Static imports and re-exports (`import { a, type B } from '...'`, `export * from '...'`), side-effect imports and
// dynamic `import('...')`.
const IMPORT = /\b(?:import|export)\s+(?:type\s+)?[\w*\s{},]*?\bfrom\s*['"]([^'"]+)['"]|\bimport\s*\(?\s*['"]([^'"]+)['"]/g
const EXTENSIONS = ['.ts', '.tsx', '/index.ts', '/index.tsx']

const specifiersIn = (source: string): string[] =>
  [...source.matchAll(IMPORT)].map((m) => m[1] ?? m[2])

const moduleId = (file: string) => path.relative(CLIENT_SRC, file).replace(/(\/index)?\.tsx?$/, '')

function resolveFile(fromFile: string, specifier: string): string | null {
  const base = path.resolve(path.dirname(fromFile), specifier)
  const found = EXTENSIONS.map((ext) => base + ext).find((candidate) => fs.existsSync(candidate))
  return found ?? null
}

/** Every module reached from the allow-list: client modules by id, packages as `package:<name>`. */
function reachedModules(): Map<string, string | null> {
  const reached = new Map<string, string | null>()
  const queue = ALLOW_LIST.map((id) => resolveFile(path.join(CLIENT_SRC, 'index.ts'), `./${id}`))
  for (const [i, file] of queue.entries()) {
    if (file === null) throw new Error(`allow-listed module not found: ${ALLOW_LIST[i]}`)
  }
  const pending = [...(queue as string[])]
  while (pending.length > 0) {
    const file = pending.pop() as string
    const id = moduleId(file)
    if (reached.has(id)) continue
    reached.set(id, file)
    for (const specifier of specifiersIn(fs.readFileSync(file, 'utf8'))) {
      if (!specifier.startsWith('.')) {
        reached.set(`package:${specifier}`, null)
        continue
      }
      const next = resolveFile(file, specifier)
      if (next === null) throw new Error(`${id} imports ${specifier}, which does not resolve`)
      pending.push(next)
    }
  }
  return reached
}

describe('shared client modules', () => {
  it('shared modules import only other shared modules', () => {
    const outside = [...reachedModules().keys()].filter((id) => !ALLOW_LIST.includes(id))
    expect(outside).toEqual([])
  })

  it('shared modules use no DOM, React DOM or three.js', () => {
    const leaks = [...reachedModules().entries()].flatMap(([id, file]) =>
      file === null ? [] : FORBIDDEN.filter((needle) => fs.readFileSync(file, 'utf8').includes(needle)).map((n) => `${id}: ${n}`),
    )
    expect(leaks).toEqual([])
  })

  it('src/shared/index.ts is the one door and opens onto the allow-list only', () => {
    const specifiers = specifiersIn(fs.readFileSync(SHARED_INDEX, 'utf8'))
    expect(specifiers.every((s) => s.startsWith('@shared/'))).toBe(true)
    expect(new Set(specifiers.map((s) => s.replace('@shared/', '')))).toEqual(new Set(ALLOW_LIST))
  })
})
