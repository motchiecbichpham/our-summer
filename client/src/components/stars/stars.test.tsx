import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { type StarAward, type StarLevel, type StarResult } from '../../api/types'
import { I18nProvider } from '../../i18n'
import { StarsCelebration } from './StarsCelebration'
import { ToyBadge } from './ToyBadge'

const NAMES = ['Wind-up Mouse', 'Spinning Top', 'Rubber Duck Captain', 'Paper Plane Pilot', 'Tin Robot', 'Jack-in-the-box', 'Kite Dragon', 'Rocket Astronaut']
const LEVELS: StarLevel[] = [0, 100, 250, 400, 600, 850, 1200, 1600].map((minStars, i) => ({
  level: i + 1,
  minStars,
  name: NAMES[i]!,
  tagline: `Line ${i + 1}.`,
  imageUrl: `/api/device-hub/toy-${i + 1}/images/front-right`,
}))

const award = (kind: StarAward['kind'], stars: number): StarAward => ({
  kind, stars, contentKind: 'experiment', contentSlug: 'mini-volcano', contentTitle: 'Mini volcano', awardedAt: '2026-11-27T10:00:00.000Z',
})

const render = (node: React.ReactNode) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <I18nProvider>{node}</I18nProvider>
    </MemoryRouter>,
  )

// The final state, as reduced motion renders it straight away.
const celebrate = (stars: StarResult) => render(<StarsCelebration stars={stars} levels={LEVELS} reducedMotion />)

describe('StarsCelebration (final state)', () => {
  it('lists the awards, the level, the bar and the link, and announces the result', () => {
    const html = celebrate({ awards: [award('first', 100), award('clean', 50)], totalBefore: 100, totalAfter: 250, levelBefore: 2, levelAfter: 3 })
    expect(html).toContain('+150 Summer Stars')
    expect(html).toContain('First finish')
    expect(html).toContain('No mistakes')
    expect(html.match(/is-shown/g)).toHaveLength(2)
    expect(html).toContain('Level 3! Rubber Duck Captain woke up.')
    expect(html).toContain('Line 3.')
    expect(html).toContain('0 / 150 to Paper Plane Pilot')
    expect(html).toContain('role="progressbar"')
    expect(html).toContain('aria-valuenow="250"')
    expect(html).toContain('aria-valuemax="400"')
    expect(html).toContain('href="/achievements"')
    expect(html).toContain('You earned 150 Summer Stars. Level 3, Rubber Duck Captain.')
    expect(html).not.toContain('confetti')
  })

  it('shows the calm line when a replay earned nothing', () => {
    const html = celebrate({ awards: [], totalBefore: 430, totalAfter: 430, levelBefore: 4, levelAfter: 4 })
    expect(html).toContain('No new stars this time. Beat your best by 10% to earn more ★')
    expect(html).not.toContain('Summer Stars</p>')
    expect(html).toContain('Level 4 · Paper Plane Pilot')
    expect(html).toContain('30 / 200 to Tin Robot')
    expect(html).not.toContain('woke up')
  })

  it('replaces the bar at level 8', () => {
    const html = celebrate({ awards: [award('faster', 25)], totalBefore: 1700, totalAfter: 1725, levelBefore: 8, levelAfter: 8 })
    expect(html).toContain('The whole toy box is awake!')
    expect(html).not.toContain('role="progressbar"')
    expect(html).toContain('+25 Summer Stars')
  })
})

describe('ToyBadge', () => {
  it('shows an earned toy in colour with a check and no bar', () => {
    const html = render(<ToyBadge level={LEVELS[0]!} state="earned" bar={null} barMin={0} toGo={0} />)
    expect(html).toContain('is-earned')
    expect(html).toContain('✓')
    expect(html).not.toContain('is-locked')
    expect(html).not.toContain('progressbar')
  })

  it('shows the next toy as a glowing silhouette with its bar and stars to go', () => {
    const html = render(<ToyBadge level={LEVELS[4]!} state="next" bar={{ value: 30, max: 200 }} barMin={400} toGo={170} />)
    expect(html).toContain('is-next')
    expect(html).toContain('is-locked')
    expect(html).toContain('Tin Robot')
    expect(html).toContain('aria-label="Tin Robot: 430 of 600 stars"')
    expect(html).toContain('170 stars to go')
  })

  it('shows a locked toy in colour to an admin, keeping its bar', () => {
    const html = render(<ToyBadge level={LEVELS[6]!} state="locked" bar={{ value: 430, max: 1200 }} barMin={0} toGo={770} revealed />)
    expect(html).toContain('toy-shelf__badge is-locked')
    expect(html).not.toContain('toy-image is-locked')
    expect(html).toContain('aria-label="Kite Dragon: 430 of 1200 stars"')
  })

  it('shows a further toy as a silhouette with its name and overall progress', () => {
    const html = render(<ToyBadge level={LEVELS[6]!} state="locked" bar={{ value: 430, max: 1200 }} barMin={0} toGo={770} />)
    expect(html).toContain('is-locked')
    expect(html).toContain('Kite Dragon')
    expect(html).toContain('Level 7')
    expect(html).toContain('aria-label="Kite Dragon: 430 of 1200 stars"')
    expect(html).not.toContain('stars to go')
  })
})
