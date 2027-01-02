import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { AiNotStartedError, fetchAiMix, fetchAiPractice } from '../api/aiBasics'
import { NotFoundError } from '../api/caseStudies'
import { SignInRequiredError } from '../api/practice'
import { type AgeGroup, type AiPracticeSet, type ContentLang } from '../api/types'
import { RequireSession } from '../auth/RequireSession'
import { useAuth } from '../auth/useSession'
import { AiPracticeRunner } from '../components/aiBasics/AiPracticeRunner'
import { PageShell } from '../components/layout'
import { Button } from '../components/ui'
import { useI18n } from '../i18n'
import { AGE_GROUPS } from '../lib/ageGroups'
import { AI_BASICS_PATH, aiLessonPath, aiLevelPath } from '../lib/paths'

/** `/ai-basics/:slug/practice`: a finished lesson's 8 questions. */
export function AiPracticePage() {
  const { slug = '' } = useParams()
  const { t } = useI18n()
  return (
    <PracticeFrame title={t('ai.practice.title')} lead={t('ai.practice.lead')} back={{ to: aiLessonPath(slug), label: t('ai.play.backToLesson') }}>
      <PracticeLoader
        key={slug}
        load={(lang, signal) => fetchAiPractice(slug, lang, signal)}
        locked={t('ai.practice.locked')}
        exit={{ to: aiLessonPath(slug), label: t('ai.play.backToLesson') }}
        done={{ to: AI_BASICS_PATH, label: t('ai.practice.toLessons') }}
      />
    </PracticeFrame>
  )
}

const levelOf = (value: string | undefined): AgeGroup | null => AGE_GROUPS.find((g) => g === value) ?? null

/** `/ai-basics/mix/:level`: questions from a level's finished lessons, mixed. */
export function AiMixPage() {
  const params = useParams()
  const { t } = useI18n()
  const level = levelOf(params.level)
  if (!level) return <Navigate to={AI_BASICS_PATH} replace />
  const list = { to: aiLevelPath(level), label: t('ai.practice.toLessons') }
  return (
    <PracticeFrame title={t('ai.mix.title')} lead={t('ai.mix.lead')} back={list}>
      <PracticeLoader key={level} mixed load={(lang, signal) => fetchAiMix(level, lang, signal)} locked={t('ai.mix.locked')} exit={list} />
    </PracticeFrame>
  )
}

type Target = { to: string; label: string }

function PracticeFrame({ title, lead, back, children }: { title: string; lead: string; back: Target; children: ReactNode }) {
  const { t } = useI18n()
  useEffect(() => {
    const previous = document.title
    document.title = `${title} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [title])
  return (
    <PageShell activeNavId="ai" back={back}>
      <main className="home-body">
        <div className="page-container ai-practice">
          <header>
            <h1 className="title page-head__title">{title}</h1>
            <p>{lead}</p>
          </header>
          <RequireSession loading={<p role="status">{t('session.loading')}</p>}>{children}</RequireSession>
        </div>
      </main>
    </PageShell>
  )
}

type Load = { key: string } & (AiPracticeSet | { locked: true } | { notFound: true } | { error: true })

type PracticeLoaderProps = {
  load: (lang: ContentLang, signal: AbortSignal) => Promise<AiPracticeSet>
  mixed?: boolean
  /** Shown when there is nothing to practise yet. */
  locked: string
  exit: Target
  /** Where the last question leads, when not to `exit`. */
  done?: Target
}

function PracticeLoader({ load, mixed = false, locked, exit, done = exit }: PracticeLoaderProps) {
  const { t, lang } = useI18n()
  const { refresh } = useAuth()
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<Load | null>(null)
  const key = `${lang}:${attempt}`
  const current = state?.key === key ? state : null

  useEffect(() => {
    const controller = new AbortController()
    load(lang, controller.signal)
      .then((set) => setState(set.items.length > 0 ? { key, ...set } : { key, locked: true }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        if (err instanceof AiNotStartedError) setState({ key, locked: true })
        else if (err instanceof NotFoundError) setState({ key, notFound: true })
        else if (err instanceof SignInRequiredError) void refresh()
        else {
          console.error(err)
          setState({ key, error: true })
        }
      })
    return () => controller.abort()
    // `load` is a new function each render; the loader is keyed by what it loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const reload = () => setAttempt((n) => n + 1)
  const linkTo = (target: Target) => (
    <Link className="btn btn--pop" to={target.to}>
      {target.label}
    </Link>
  )

  if (!current) return <p role="status">{t('ai.practice.loading')}</p>
  if ('items' in current) return <AiPracticeRunner key={key} items={current.items} bigIdea={current.bigIdea} mixed={mixed} onAgain={reload} exit={linkTo(done)} />
  if ('error' in current) {
    return (
      <div className="page-state page-state--message" role="alert">
        <p>{t('ai.practice.error')}</p>
        <Button variant="ghost" onClick={reload}>
          {t('cases.retry')}
        </Button>
      </div>
    )
  }
  return (
    <div className="page-state page-state--message">
      <p>{'locked' in current ? locked : t('ai.lesson.notFound')}</p>
      {linkTo(exit)}
    </div>
  )
}
