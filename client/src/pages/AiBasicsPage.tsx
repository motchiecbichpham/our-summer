import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { fetchAiLessons } from '../api/aiBasics'
import { type AgeGroup, type AiLessonSummary } from '../api/types'
import { useSession } from '../auth/useSession'
import { AiLessonCard } from '../components/aiBasics/AiLessonCard'
import { aiListProgress, aiUnits, defaultAiLevel, isAiMixOpen, lessonsAt, type AiUnit } from '../components/aiBasics/aiDisplay'
import { SceneBanner } from '../components/brand'
import { PageShell } from '../components/layout'
import { Button, Callout, ProgressBar } from '../components/ui'
import { useI18n } from '../i18n'
import { AGE_GROUPS, ageLongLabel } from '../lib/ageGroups'
import { aiMixPath } from '../lib/paths'

type Load = { key: string; lessons: AiLessonSummary[] } | { key: string; error: true }

const SKELETONS = 6

/** `/ai-basics`: one age level's lessons by unit, with the student's progress (docs/specs/ai-basics.md, 4). */
export function AiBasicsPage() {
  const { t, lang } = useI18n()
  const session = useSession()
  const user = session.status === 'signed-in' ? session.user : null
  const [params, setParams] = useSearchParams()
  const level = AGE_GROUPS.find((g) => g === params.get('level')) ?? defaultAiLevel(user?.ageGroup)
  const [attempt, setAttempt] = useState(0)
  const [load, setLoad] = useState<Load | null>(null)
  const key = `${lang}:${user?.id ?? session.status}:${attempt}`
  const current = load?.key === key ? load : null

  useEffect(() => {
    const controller = new AbortController()
    fetchAiLessons(lang, controller.signal)
      .then((list) => setLoad({ key, lessons: list.data }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        console.error(err)
        setLoad({ key, error: true })
      })
    return () => controller.abort()
  }, [lang, key])

  useEffect(() => {
    const previous = document.title
    document.title = `${t('nav.ai')} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [t])

  const lessons = current && 'lessons' in current ? lessonsAt(current.lessons, level) : null
  const progress = lessons ? aiListProgress(lessons) : null

  // The lesson to play next: the first one that isn't finished.
  const nextSlug = lessons?.find((lesson) => lesson.hasActivity && lesson.status !== 'finished')?.slug ?? null

  return (
    <PageShell
      activeNavId="ai"
      title={
        progress &&
        (user ? (
          <div className="ai-basics__progress">
            <p className="topbar__count">{t('ai.list.progress', { n: progress.finished, total: progress.total })}</p>
            <ProgressBar value={progress.finished} max={progress.total} label={t('ai.list.progressLabel')} />
          </div>
        ) : (
          <p className="topbar__count">{t('ai.list.signIn')}</p>
        ))
      }
    >
      <main className="home-body">
        <div className="page-container ai-basics">
          <SceneBanner
            scene="ai"
            title={<h1 className="title page-head__title">{t('nav.ai')}</h1>}
            lead={`${t('ai.list.heading')}. ${t('ai.list.lead')}`}
          />

          <LevelPicker level={level} onPick={(next) => setParams({ level: next }, { replace: true })} />

          {!current && (
            <ul className="ai-basics__list" aria-busy="true">
              <li className="visually-hidden" role="status">
                {t('ai.list.loading')}
              </li>
              {Array.from({ length: SKELETONS }, (_, i) => (
                <li key={i} className="ai-lesson-card card ai-lesson-card--skeleton" aria-hidden="true">
                  <span className="skeleton icon-tile" />
                  <span className="skeleton skeleton--title" />
                  <span className="skeleton skeleton--line" />
                </li>
              ))}
            </ul>
          )}

          {current && 'error' in current && (
            <div className="page-state">
              <Callout tone="warn" title={t('cases.errorTitle')}>
                <p>{t('ai.list.error')}</p>
                <Button variant="ghost" className="page-state__retry" onClick={() => setAttempt((n) => n + 1)}>
                  {t('cases.retry')}
                </Button>
              </Callout>
            </div>
          )}

          {lessons && (
            <>
              {user && <MixCard level={level} open={isAiMixOpen(lessons)} />}
              <ol className="ai-basics__units">
                {aiUnits(lessons).map((unit) => (
                  <Unit key={unit.unit} unit={unit} nextSlug={nextSlug} />
                ))}
              </ol>
              <p className="ai-basics__credit">{t('ai.list.credit')}</p>
            </>
          )}
        </div>
      </main>
    </PageShell>
  )
}

function LevelPicker({ level, onPick }: { level: AgeGroup; onPick: (level: AgeGroup) => void }) {
  const { t } = useI18n()
  return (
    <div className="ai-levels" role="group" aria-label={t('ai.level.label')}>
      {AGE_GROUPS.map((group) => (
        <button key={group} type="button" className="ai-levels__choice" aria-pressed={group === level} onClick={() => onPick(group)}>
          {ageLongLabel(t, group)}
        </button>
      ))}
    </div>
  )
}

function Unit({ unit, nextSlug }: { unit: AiUnit; nextSlug: string | null }) {
  const { t } = useI18n()
  return (
    <li className={`ai-unit ${unit.lessons.length > 1 ? 'ai-unit--wide' : ''}`.trim()}>
      <div>
        <p className="ai-unit__number">{t('ai.unit.label', { n: unit.unit })}</p>
        <h2 className="ai-unit__title">{t(unit.titleKey)}</h2>
      </div>
      <ol className="ai-unit__lessons">
        {unit.lessons.map((lesson) => (
          <li key={lesson.slug}>
            <AiLessonCard lesson={lesson} next={lesson.slug === nextSlug} />
          </li>
        ))}
      </ol>
    </li>
  )
}

function MixCard({ level, open }: { level: AgeGroup; open: boolean }) {
  const { t } = useI18n()
  return (
    <section className="ai-mix card">
      <div>
        <h2 className="ai-mix__title">{t('ai.mix.title')}</h2>
        <p>{t(open ? 'ai.mix.lead' : 'ai.mix.locked')}</p>
      </div>
      {open && (
        <Link className="btn btn--pop" to={aiMixPath(level)}>
          {t('ai.mix.cta')}
        </Link>
      )}
    </section>
  )
}
