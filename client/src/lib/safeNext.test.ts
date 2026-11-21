import { describe, expect, it } from 'vitest'
import { caseSlugFromPracticePath, practicePath, safeNext, signInPath } from './safeNext'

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

describe('paths', () => {
  it('builds the practice and sign-in paths', () => {
    expect(practicePath('hanoi-study-room')).toBe('/case-studies/hanoi-study-room/practice')
    expect(signInPath(practicePath('hanoi-study-room'))).toBe(
      '/sign-in?next=%2Fcase-studies%2Fhanoi-study-room%2Fpractice',
    )
  })

  it('finds the case slug in a practice path only', () => {
    expect(caseSlugFromPracticePath('/case-studies/hanoi-study-room/practice')).toBe('hanoi-study-room')
    expect(caseSlugFromPracticePath('/case-studies/hanoi-study-room')).toBeNull()
    expect(caseSlugFromPracticePath('/')).toBeNull()
  })
})
