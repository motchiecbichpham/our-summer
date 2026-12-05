import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { getStars } from '../../api/stars'
import { type StarAwardKind, type StarLevel, type StarResult } from '../../api/types'
import { useI18n, type MessageKey } from '../../i18n'
import { StarBar } from './StarBar'
import { awardSteps, type Bar, celebrationOf, type LevelProgress } from './starDisplay'

// The stars block of the completion dialogs (docs/specs/achievements.md, "Celebration in the completion dialog").
// About 2.5 s: the stars count up, the level bar fills, and a level-up pops the new toy out of its box.
// Any click skips to the end; with reduced motion the end shows at once, with a short fade.

const COUNT_MS = 800
const BAR_MS = 700
/** On a level-up: the old bar fills to the end, the toy pops, then the bar restarts in the new range. */
const FILL_MS = 400
const REFILL_MS = 500
const END_MS = 2500
const CONFETTI = 18

export const AWARD_KEYS: Record<StarAwardKind, MessageKey> = {
  first: 'stars.award.first',
  clean: 'stars.award.clean',
  faster: 'stars.award.faster',
  recall: 'stars.award.recall',
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const easeOut = (x: number) => 1 - (1 - x) ** 3
const lerp = (a: number, b: number, x: number) => a + (b - a) * x

/** Milliseconds since the start, frozen at `end`; `skip` jumps there. Starts at `end` when not animated. */
function useTimeline(animate: boolean, end: number): [number, () => void] {
  const [elapsed, setElapsed] = useState(animate ? 0 : end)
  const done = elapsed >= end
  useEffect(() => {
    if (!animate || done) return
    let frame = 0
    const start = performance.now() - elapsed
    const tick = (now: number) => {
      const next = Math.min(end, now - start)
      setElapsed(next)
      if (next < end) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
    // `elapsed` only seeds the start time once.
  }, [animate, done, end])
  return [elapsed, () => setElapsed(end)]
}

type StarsCelebrationProps = {
  stars: StarResult
  /** The 8 levels; fetched when absent. Tests pass them in. */
  levels?: StarLevel[]
  /** Forces reduced motion (tests); otherwise read from the media query. */
  reducedMotion?: boolean
}

export function StarsCelebration({ stars, levels: givenLevels, reducedMotion }: StarsCelebrationProps) {
  const { lang } = useI18n()
  const [levels, setLevels] = useState<StarLevel[] | null>(givenLevels ?? null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (givenLevels) return
    const controller = new AbortController()
    getStars(lang, controller.signal)
      .then((summary) => setLevels(summary.levels))
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [givenLevels, lang])

  if (!levels) {
    // Without the levels there's no toy or bar to show: the award lines alone, final, keep the dialog useful.
    return failed ? <StarsLines stars={stars} count={stars.totalAfter - stars.totalBefore} shown={stars.awards.length} /> : null
  }
  return <Celebration stars={stars} levels={levels} reducedMotion={reducedMotion ?? prefersReducedMotion()} />
}

function StarsLines({ stars, count, shown }: { stars: StarResult; count: number; shown: number }) {
  const { t } = useI18n()
  return (
    <>
      <p className="stars-celebration__total">
        <span className="stars-celebration__star" aria-hidden="true">★</span> {t('stars.earned', { n: Math.round(count) })}
      </p>
      <ul className="stars-celebration__awards">
        {stars.awards.map((a, i) => (
          <li key={`${a.kind}-${i}`} className={`stars-celebration__award${i < shown ? ' is-shown' : ''}`}>
            <span>{t(AWARD_KEYS[a.kind])}</span>
            <span className="stars-celebration__dots" aria-hidden="true" />
            <span>{t('stars.plus', { n: a.stars })}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

function Celebration({ stars, levels, reducedMotion }: { stars: StarResult; levels: StarLevel[]; reducedMotion: boolean }) {
  const { t } = useI18n()
  const plan = useMemo(() => celebrationOf(stars, levels), [stars, levels])
  const steps = useMemo(() => awardSteps(stars), [stars])
  const animate = plan.kind !== 'none' && !reducedMotion
  const [elapsed, skip] = useTimeline(animate, END_MS)
  const done = elapsed >= END_MS
  const sectionRef = useRef<HTMLElement>(null)

  // Any click in the dialog skips to the end (the dialog is the section's closest <dialog>).
  useEffect(() => {
    if (done) return
    const dialog = sectionRef.current?.closest('dialog') ?? sectionRef.current
    dialog?.addEventListener('pointerdown', skip)
    return () => dialog?.removeEventListener('pointerdown', skip)
  }, [done, skip])

  const countX = clamp01(elapsed / COUNT_MS)
  const earned = plan.kind === 'none' ? 0 : plan.earned
  const count = done ? earned : Math.round(earned * easeOut(countX))
  const shown = done ? steps.length : steps.filter((s) => count >= s).length

  const levelUp = plan.kind === 'level-up'
  const popAt = COUNT_MS + FILL_MS
  const popped = levelUp && elapsed >= popAt
  const shownLevel = levelUp && !popped ? stars.levelBefore : plan.level
  const toy = levels.find((l) => l.level === shownLevel)

  let bar: Bar | null = plan.final?.bar ?? null
  let progress: LevelProgress | null = plan.final
  if (!done && plan.kind === 'stars' && plan.final) {
    const x = easeOut(clamp01((elapsed - COUNT_MS) / BAR_MS))
    bar = { value: lerp(plan.from.value, plan.final.bar.value, x), max: plan.final.bar.max }
  } else if (!done && plan.kind === 'level-up') {
    if (!popped) {
      const x = easeOut(clamp01((elapsed - COUNT_MS) / FILL_MS))
      bar = { value: lerp(plan.from.value, plan.from.max, x), max: plan.from.max }
      progress = null
    } else if (plan.final) {
      const x = easeOut(clamp01((elapsed - popAt) / REFILL_MS))
      bar = { value: lerp(0, plan.final.bar.value, x), max: plan.final.bar.max }
    }
  }
  const atTop = plan.final === null && (done || !levelUp || popped)

  const announce =
    plan.kind === 'none'
      ? t('stars.announceNone', { level: plan.level, name: levels.find((l) => l.level === plan.level)?.name ?? '' })
      : t('stars.announce', { n: plan.earned, level: plan.level, name: levels.find((l) => l.level === plan.level)?.name ?? '' })

  return (
    <section
      ref={sectionRef}
      className={`stars-celebration${reducedMotion ? ' is-reduced' : ''}${done ? ' is-done' : ''}`}
      aria-label={t('achievements.title')}
    >
      {plan.kind === 'none' ? (
        <p className="stars-celebration__calm">{t('stars.none')}</p>
      ) : (
        <StarsLines stars={stars} count={count} shown={shown} />
      )}

      <div className="stars-celebration__level">
        <div className={`stars-celebration__box${popped ? ' is-popped' : ''}`}>
          {toy && <img key={toy.level} className="stars-celebration__toy" src={toy.imageUrl} alt="" />}
          {popped && !reducedMotion && <Confetti />}
        </div>
        <div className="stars-celebration__info">
          {toy && <p className="stars-celebration__name">{t('stars.levelName', { n: toy.level, name: toy.name })}</p>}
          {popped && plan.kind === 'level-up' && (
            <>
              <p className="stars-celebration__levelup">{t('stars.levelUp', { n: plan.toy.level, name: plan.toy.name })}</p>
              <p className="stars-celebration__tagline">{plan.toy.tagline}</p>
            </>
          )}
          {atTop ? (
            <p className="stars-celebration__awake">{t('stars.awake')}</p>
          ) : (
            bar && (
              <>
                <StarBar bar={bar} min={progress ? progress.next.minStars - progress.bar.max : 0} name={progress?.next.name ?? toy?.name ?? ''} />
                {progress && (
                  <p className="stars-celebration__bar-text">
                    {t('stars.barLabel', { done: Math.round(bar.value), range: bar.max, name: progress.next.name })}
                    {' · '}
                    {t('stars.toGo', { n: Math.max(0, Math.round(bar.max - bar.value)) })}
                  </p>
                )}
              </>
            )
          )}
          <Link className="stars-celebration__link" to="/achievements">{t('stars.seeToyBox')}</Link>
        </div>
      </div>

      <p className="visually-hidden" role="status">{done ? announce : ''}</p>
    </section>
  )
}

function Confetti() {
  return (
    <span className="confetti" aria-hidden="true">
      {Array.from({ length: CONFETTI }, (_, i) => (
        <span key={i} className="confetti__bit" style={{ '--i': i, '--n': CONFETTI } as CSSProperties} />
      ))}
    </span>
  )
}

