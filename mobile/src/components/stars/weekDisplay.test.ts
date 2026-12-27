import { starLevels, starSummary, weekOf } from '../../testing/starFixtures'
import { badgeOrder, bannerOf, chartTopMinutes, highlightedDay, localDate, minutesText } from './weekDisplay'

const MONDAY = '2026-12-21'

describe('minutesText (BR-3)', () => {
  it.each([[0, '0'], [1, '< 1'], [59, '< 1'], [60, '1'], [42 * 60 + 59, '42']])('%i seconds is %s', (seconds, text) => {
    expect(minutesText(seconds)).toBe(text)
  })
})

describe('chartTopMinutes (BR-6)', () => {
  it.each([[0, 30], [30, 30], [31, 60], [60, 60], [61, 90]])('a busiest day of %i min tops at %i', (minutes, top) => {
    expect(chartTopMinutes(weekOf(MONDAY, [5, minutes]).days)).toBe(top)
  })
})

describe('highlightedDay', () => {
  const { days } = weekOf(MONDAY, [10, 50, 0, 42])
  it('is today in this week', () => expect(highlightedDay(days, 'this', '2026-12-24')).toBe(3))
  it('is the busiest day in last week', () => expect(highlightedDay(days, 'last', '2026-12-24')).toBe(1))
  it('is the busiest day when the phone and the server disagree on the week', () =>
    expect(highlightedDay(days, 'this', '2026-12-28')).toBe(1))
})

it('localDate is the phone’s own date', () => {
  expect(localDate(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05')
})

describe('badgeOrder', () => {
  const order = (level: number) => badgeOrder(starLevels, level).map((l) => l.level)
  it('is the next one, the earned ones newest first, then the rest', () => {
    expect(order(1)).toEqual([2, 1, 3, 4, 5, 6, 7, 8])
    expect(order(3)).toEqual([4, 3, 2, 1, 5, 6, 7, 8])
    expect(order(8)).toEqual([8, 7, 6, 5, 4, 3, 2, 1])
  })
})

describe('bannerOf', () => {
  const empty = weekOf(MONDAY)
  it('encourages a student who studied this week', () => {
    expect(bannerOf(starSummary(150, 2), weekOf(MONDAY, [1]), empty)).toMatchObject({ kind: 'studied', toy: { level: 3 }, toGo: 100 })
  })
  it('counts stars earned this week before study time was recorded (BR-4)', () => {
    expect(bannerOf(starSummary(150, 2), weekOf(MONDAY, [], { starsEarned: 150 }), empty).kind).toBe('studied')
  })
  it('waits for a student with nothing yet this week', () => {
    expect(bannerOf(starSummary(150, 2), empty, empty)).toMatchObject({ kind: 'ready', isNew: false })
  })
  it('knows a new student: no stars and no time in either week', () => {
    expect(bannerOf(starSummary(0, 1), empty, empty)).toMatchObject({ kind: 'ready', isNew: true })
    expect(bannerOf(starSummary(0, 1), empty, weekOf('2026-12-14', [5]))).toMatchObject({ kind: 'ready', isNew: false })
  })
  it('celebrates the whole toy box at level 8, whatever the week', () => {
    expect(bannerOf(starSummary(1700, 8), empty, empty)).toMatchObject({ kind: 'all-awake', toy: { level: 8 } })
  })
})
