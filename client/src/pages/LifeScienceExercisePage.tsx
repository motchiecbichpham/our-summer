import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router'
import { PageShell } from '../components/layout'
import { ExerciseDetailView } from '../components/lifeScience/ExerciseDetail'
import { type ExerciseLoadResult, loadExercise } from '../components/lifeScience/exerciseLoad'
import { EXERCISES_PATH } from '../components/lifeScience/lifeDisplay'
import { useI18n } from '../i18n'
import { type FromListState } from './CaseStudyPage'

type KeyedResult = { key: string; result: ExerciseLoadResult }

/** One Life Science exercise: its task, the answer behind a button, and its book credit. */
export function LifeScienceExercisePage() {
  const { slug = '' } = useParams()
  const { t, lang } = useI18n()
  const location = useLocation()
  const listPath = `${EXERCISES_PATH}${(location.state as FromListState | null)?.listSearch ?? ''}`

  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState<KeyedResult | null>(null)
  const requestKey = `${slug}:${lang}:${attempt}`
  const result = loaded?.key === requestKey ? loaded.result : null
  const name = result && 'data' in result ? result.data.name : null

  useEffect(() => {
    const controller = new AbortController()
    void loadExercise(slug, lang, controller.signal).then((next) => {
      if (!controller.signal.aborted) setLoaded({ key: `${slug}:${lang}:${attempt}`, result: next })
    })
    return () => controller.abort()
  }, [slug, lang, attempt])

  useEffect(() => {
    if (!name) return
    const previous = document.title
    document.title = `${name} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [name])

  return (
    <PageShell activeNavId="life" back={{ to: listPath, label: t('life.tabExercises') }}>
      <main className="home-body">
        <ExerciseDetailView result={result} listPath={listPath} onRetry={() => setAttempt((n) => n + 1)} />
      </main>
    </PageShell>
  )
}
