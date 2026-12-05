import { describe, expect, it } from 'vitest'
import { ProfileError } from '../../api/profile'
import { initialOf, IN_PROGRESS_LIMIT, pickInProgress, profileErrorView, type ProfilePracticeItem } from './profileDisplay'

const progress = (status: 'in_progress' | 'finished', lastOpenedAt: string) => ({
  status,
  startedAt: '2026-11-01T10:00:00.000Z',
  lastOpenedAt,
  finishedAt: status === 'finished' ? lastOpenedAt : null,
})

const hanoi: ProfilePracticeItem = {
  ...progress('in_progress', '2026-11-20T10:00:00.000Z'),
  caseStudy: { slug: 'hanoi-study-room', name: 'Fresh air for a Hanoi study room' },
}
const volcano: ProfilePracticeItem = {
  ...progress('in_progress', '2026-11-21T10:00:00.000Z'),
  type: 'experiment',
  experiment: { slug: 'mini-volcano', name: 'Mini volcano' },
}

describe('pickInProgress', () => {
  it('builds links for case items without a type', () => {
    expect(pickInProgress([hanoi])).toEqual([
      {
        key: 'case:hanoi-study-room',
        kind: 'case',
        title: 'Fresh air for a Hanoi study room',
        lastOpenedAt: hanoi.lastOpenedAt,
        detailPath: '/case-studies/hanoi-study-room',
        practicePath: '/case-studies/hanoi-study-room/practice',
      },
    ])
  })

  it('builds links for case items with a type and for experiments', () => {
    const typed: ProfilePracticeItem = { ...hanoi, type: 'case_study' }
    const rows = pickInProgress([typed, volcano])
    expect(rows.map((r) => [r.kind, r.detailPath, r.practicePath])).toEqual([
      ['lab', '/chemistry-lab/mini-volcano', '/chemistry-lab/mini-volcano/practice'],
      ['case', '/case-studies/hanoi-study-room', '/case-studies/hanoi-study-room/practice'],
    ])
  })

  it('keeps only in-progress items, newest first', () => {
    const finishedVolcano: ProfilePracticeItem = { ...volcano, status: 'finished' }
    expect(pickInProgress([hanoi, volcano]).map((r) => r.title)).toEqual(['Mini volcano', 'Fresh air for a Hanoi study room'])
    expect(pickInProgress([hanoi, finishedVolcano]).map((r) => r.title)).toEqual(['Fresh air for a Hanoi study room'])
  })

  it('stops at the limit (3 by default)', () => {
    expect(IN_PROGRESS_LIMIT).toBe(3)
    expect(pickInProgress([hanoi, volcano], 1).map((r) => r.title)).toEqual(['Mini volcano'])
  })

  it('is empty when nothing is in progress', () => {
    expect(pickInProgress([{ ...hanoi, status: 'finished' }])).toEqual([])
  })
})

describe('initialOf', () => {
  it('takes the first character, including non-BMP ones', () => {
    expect(initialOf(' minh')).toBe('m')
    expect(initialOf('😀abc')).toBe('😀')
    expect(initialOf('')).toBe('?')
  })
})

describe('profileErrorView', () => {
  it.each([
    [new ProfileError(401, 'x'), { kind: 'signed-out' }],
    [new ProfileError(422, 'x', 'nickname'), { kind: 'field', field: 'nickname', message: 'signin.errNickname' }],
    [new ProfileError(403, 'x', 'currentPassword'), { kind: 'field', field: 'currentPassword', message: 'profile.errWrongPassword' }],
    [new ProfileError(403, 'x', 'password'), { kind: 'field', field: 'password', message: 'profile.errWrongPassword' }],
    [new ProfileError(409, 'x', 'email'), { kind: 'field', field: 'email', message: 'signin.errEmailTaken' }],
    [new ProfileError(429, 'x'), { kind: 'form', message: 'signin.errTooMany' }],
    [new ProfileError(500, 'x'), { kind: 'form', message: 'profile.errServer' }],
    [new Error('x'), { kind: 'form', message: 'profile.errServer' }],
  ])('maps %o', (err, view) => {
    expect(profileErrorView(err)).toEqual(view)
  })
})
