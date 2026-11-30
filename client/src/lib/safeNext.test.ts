import { describe, expect, it } from 'vitest'
import { safeNext } from './safeNext'

describe('safeNext', () => {
  it.each([
    '/case-studies/hanoi-study-room/practice',
    '/?q=water&difficulty=1',
    '/case-studies/x#story',
  ])('keeps the in-app path %s', (path) => {
    expect(safeNext(path)).toBe(path)
  })

  it.each([null, '', 'case-studies', '//evil.com', '//evil.com/path', 'https://evil.com', '/\\evil.com', 'javascript:alert(1)'])(
    'falls back for %s',
    (next) => {
      expect(safeNext(next)).toBe('/')
    },
  )
})
