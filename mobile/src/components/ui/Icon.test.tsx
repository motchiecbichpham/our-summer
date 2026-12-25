import { readdirSync, readFileSync, statSync } from 'fs'
import { join, relative } from 'path'

import { render, screen } from '@testing-library/react-native'

import { tokens } from '../../theme/tokens'
import { IconText, splitArrows } from './Icon'

const SRC = join(__dirname, '../..')
const ICON_FILE = 'components/ui/Icon.tsx'

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : []
  })

describe('the icon set', () => {
  it('is Lucide, imported only by Icon.tsx: every other file uses Icon', () => {
    const files = sourceFiles(SRC)
    expect(files.length).toBeGreaterThan(50)
    const offenders = files
      .map((path) => ({ file: relative(SRC, path), text: readFileSync(path, 'utf8') }))
      .filter(({ file, text }) => file !== ICON_FILE && /from '(lucide-react-native|@expo\/vector-icons|react-native-vector-icons)[^']*'/.test(text))
      .map(({ file }) => file)
    expect(offenders).toEqual([])
  })
})

describe('splitArrows', () => {
  it('takes the ← and → off either end of a shared text', () => {
    expect(splitArrows('← Back to the experiment')).toEqual({ text: 'Back to the experiment', back: true, forward: false })
    expect(splitArrows('Sign in →')).toEqual({ text: 'Sign in', back: false, forward: true })
    expect(splitArrows('Continue → Mini volcano')).toEqual({ text: 'Continue → Mini volcano', back: false, forward: false })
  })
})

describe('IconText', () => {
  it('shows the text without its arrow characters', async () => {
    await render(<IconText text="Sign in →" style={{ color: tokens.color.ink }} />)
    expect(screen.getByText('Sign in')).toBeTruthy()
    expect(screen.queryByText('Sign in →')).toBeNull()
  })
})
