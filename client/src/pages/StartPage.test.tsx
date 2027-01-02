import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { type HomeSuggestion } from '../api/types'
import { MainNav } from '../components/layout/MainNav'
import { mainNavItems } from '../components/layout/navItems'
import { STAR_VALUES } from '../components/stars/starRules'
import { suggestionPath } from '../lib/homeSuggestion'
import { Greeting, StartAgeQuestion, StartSuggestion, StartWelcome } from './StartPage'

const rainbowMilk: HomeSuggestion = {
  kind: 'experiment',
  slug: 'rainbow-milk',
  title: 'Rainbow milk',
  coverImageUrl: '/api/experiments/rainbow-milk/images/cover?v=abcdef123456',
  difficulty: 1,
  estimatedMinutes: 10,
  needsAdult: false,
  ageGroup: 'primary',
  matchesAgeGroup: true,
  status: 'not_started',
}

const render = (node: React.ReactNode) => renderToStaticMarkup(<MemoryRouter>{node}</MemoryRouter>)

describe('StartPage', () => {
  it('Home is the first nav item, links to / and is active there; Life Science comes next', () => {
    const html = render(<MainNav activeId="home" />)
    expect(mainNavItems[0]).toMatchObject({ id: 'home', to: '/' })
    expect(mainNavItems[1]).toMatchObject({ id: 'life', to: '/life-science' })
    // Case studies and the Device Hub are hidden while the IoT lab is rebuilt.
    expect(mainNavItems.map((i) => i.id)).not.toEqual(expect.arrayContaining(['cases']))
    expect(mainNavItems.map((i) => i.id)).not.toEqual(expect.arrayContaining(['hub']))
    // My labs is a tab of the mobile app only.
    expect(mainNavItems.map((i) => i.id)).not.toContain('practice')
    expect(html).toContain('<span>Life Science</span>')
    expect(html).toMatch(/^<nav[^>]*><a class="nav__item is-active" aria-current="page" href="\/"/)
    expect(html).toContain('<span>Home</span>')
    expect(html).toMatch(/<a [^>]*data-tour="achievements"[^>]*>|<a [^>]*href="\/achievements"[^>]*data-tour="achievements"/)
    expect(html.match(/data-tour="achievements"/g)).toHaveLength(1)
  })

  it('signed out: the welcome view links to create an account and sign in, both back to Home', () => {
    const html = render(<StartWelcome />)
    expect(html).toContain('href="/sign-in?mode=sign-up&amp;next=%2F"')
    expect(html).toContain('href="/sign-in?next=%2F"')
    for (const subject of ['life-science', 'chemistry-lab', 'ai-basics']) expect(html).toContain(`href="/${subject}"`)
  })

  it('no age range: asks with three buttons', () => {
    const html = render(<StartAgeQuestion onPick={async () => true} />)
    expect(html).toContain('How old are you?')
    for (const label of ['6–10', '11–15', '16–18']) expect(html).toContain(`>${label}</button>`)
  })

  it('greets the student by nickname', () => {
    expect(render(<Greeting nickname="Minh" />)).toContain('<h1 class="title start-page__greeting">Hi Minh!</h1>')
  })

  it('a suggestion: the card and a Start it button to the practice page, no note', () => {
    const html = render(<StartSuggestion suggestion={rainbowMilk} />)
    expect(html).toContain('Rainbow milk')
    expect(html).toContain('Beginner')
    expect(html).toContain('10 min')
    expect(html).toContain('src="/api/experiments/rainbow-milk/images/cover?v=abcdef123456"')
    expect(html).toContain('href="/chemistry-lab/rainbow-milk/practice"')
    expect(html).toContain('Start it →')
    expect(html).not.toContain('younger students')
    expect(html).not.toContain('Needs an adult')
  })

  it('says what finishing earns, from the star rules, and nothing once finished', () => {
    const lab = render(<StartSuggestion suggestion={rainbowMilk} />)
    expect(lab).toContain(
      `Finish it to earn ★ ${STAR_VALUES.firstExperiment} Summer Stars, +${STAR_VALUES.clean} with no mistakes.`,
    )
    expect(lab).toContain('data-tour="stars"')
    expect(lab).toContain('data-tour="suggestion"')
    expect(lab).toContain('data-tour="explore"')
    const study = render(<StartSuggestion suggestion={{ ...rainbowMilk, kind: 'case-study' }} />)
    expect(study).toContain(`★ ${STAR_VALUES.firstCase} Summer Stars`)
    const done = render(<StartSuggestion suggestion={{ ...rainbowMilk, status: 'finished' }} />)
    expect(done).not.toContain('Summer Stars')
    expect(done).not.toContain('data-tour="stars"')
  })

  it('the mismatch note, needs an adult, and no cover when the URL is null', () => {
    const html = render(
      <StartSuggestion
       
        suggestion={{ ...rainbowMilk, matchesAgeGroup: false, needsAdult: true, coverImageUrl: null }}
      />,
    )
    expect(html).toContain('Made for younger students')
    expect(html).toContain('Needs an adult')
    expect(html).not.toContain('start-mission__cover')
  })

  it('no suggestion: new missions are on their way', () => {
    const html = render(<StartSuggestion suggestion={null} />)
    expect(html).toContain('New missions are on their way.')
    expect(html).not.toContain('start-mission')
    expect(html).toContain('data-tour="explore"')
  })

  it('the button follows the status', () => {
    expect(render(<StartSuggestion suggestion={{ ...rainbowMilk, status: 'in_progress' }} />)).toContain('Continue →')
    expect(render(<StartSuggestion suggestion={{ ...rainbowMilk, status: 'finished' }} />)).toContain('Do it again →')
    expect(suggestionPath({ ...rainbowMilk, status: 'finished' })).toBe('/chemistry-lab/rainbow-milk/practice?again=1')
    expect(suggestionPath({ ...rainbowMilk, kind: 'case-study', slug: 'hanoi-study-room' })).toBe(
      '/case-studies/hanoi-study-room/practice',
    )
  })
})
