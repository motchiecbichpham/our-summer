import { describe, expect, it } from 'vitest'
import { isTimeZone, slotStart, summarizeWeek, weekDates } from './week.js'

const PARIS = 'Europe/Paris'
const SAIGON = 'Asia/Ho_Chi_Minh'
const at = (iso: string) => new Date(iso)
const slot = (iso: string, seconds: number) => ({ at: slotStart(at(iso)), seconds })

describe('weekDates', () => {
  it('is Monday to Sunday of the local week', () => {
    expect(weekDates('this', PARIS, at('2026-12-24T12:00:00Z'))).toEqual([
      '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27',
    ])
  })

  it('last week is the 7 days before', () => {
    const last = weekDates('last', PARIS, at('2026-12-24T12:00:00Z'))
    expect([last[0], last[6]]).toEqual(['2026-12-14', '2026-12-20'])
  })

  it.each([
    [PARIS, '2026-12-27T22:59:00Z', '2026-12-21'],
    [PARIS, '2026-12-27T23:01:00Z', '2026-12-28'],
    [SAIGON, '2026-12-27T16:59:00Z', '2026-12-21'],
    [SAIGON, '2026-12-27T17:01:00Z', '2026-12-28'],
  ])('in %s, the week holding %s starts on %s', (tz, now, monday) => {
    expect(weekDates('this', tz, at(now))[0]).toBe(monday)
  })

  it('keeps 7 different days across a clock change and a new year', () => {
    expect(weekDates('this', PARIS, at('2026-10-25T22:30:00Z'))[6]).toBe('2026-10-25')
    expect(weekDates('this', PARIS, at('2027-01-01T12:00:00Z'))).toContain('2027-01-03')
  })
})

describe('summarizeWeek', () => {
  it.each([
    [PARIS, '2026-12-23T22:59:00Z', '2026-12-23T23:01:00Z'],
    [SAIGON, '2026-12-23T16:59:00Z', '2026-12-23T17:01:00Z'],
  ])('in %s, 23:59 and 00:01 land on their own local days', (tz, before, after) => {
    const week = summarizeWeek(weekDates('this', tz, at('2026-12-24T12:00:00Z')), tz, [slot(before, 30), slot(after, 40)], [])
    expect(week.days.filter((d) => d.seconds > 0)).toEqual([
      { date: '2026-12-23', seconds: 30 },
      { date: '2026-12-24', seconds: 40 },
    ])
    expect(week.studySeconds).toBe(70)
  })

  it('counts stars and first finishes of the week only', () => {
    const dates = weekDates('this', PARIS, at('2026-12-24T12:00:00Z'))
    const award = (iso: string, name: string, stars: number) => ({ at: at(iso), award: name, stars })
    const week = summarizeWeek(dates, PARIS, [slot('2026-12-20T12:00:00Z', 99)], [
      award('2026-12-20T22:59:00Z', 'first', 100),
      award('2026-12-20T23:01:00Z', 'first', 100),
      award('2026-12-22T12:00:00Z', 'clean', 50),
      award('2026-12-27T23:01:00Z', 'first', 100),
    ])
    expect(week).toMatchObject({ weekStart: '2026-12-21', studySeconds: 0, starsEarned: 150, missionsFinished: 1 })
  })
})

describe('isTimeZone', () => {
  it('takes IANA names only', () => {
    for (const ok of [PARIS, SAIGON, 'UTC', 'America/Argentina/Buenos_Aires']) expect(isTimeZone(ok), ok).toBe(true)
    for (const bad of ['', 'Mars/Base', '+07:00', undefined, ['UTC'], "UTC'; --"]) expect(isTimeZone(bad), String(bad)).toBe(false)
  })
})
