import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router'
import { PageShell } from '../components/layout'
import { CourseDetailView } from '../components/lifeScience/CourseDetail'
import { type CourseLoadResult, loadCourse } from '../components/lifeScience/courseLoad'
import { courseListPath } from '../components/lifeScience/lifeDisplay'
import { useI18n } from '../i18n'
import { type FromListState } from './CaseStudyPage'

type KeyedResult = { key: string; result: CourseLoadResult }

/** A Life Science course: header and lesson titles (docs/specs/life-science-course-detail.md). */
export function LifeScienceCoursePage() {
  const { slug = '' } = useParams()
  const { t, lang } = useI18n()
  const location = useLocation()
  const listSearch = (location.state as FromListState | null)?.listSearch ?? ''

  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState<KeyedResult | null>(null)
  const requestKey = `${slug}:${lang}:${attempt}`
  const result = loaded?.key === requestKey ? loaded.result : null
  const courseName = result && 'data' in result ? result.data.name : null

  useEffect(() => {
    const controller = new AbortController()
    void loadCourse(slug, lang, controller.signal).then((next) => {
      if (!controller.signal.aborted) setLoaded({ key: `${slug}:${lang}:${attempt}`, result: next })
    })
    return () => controller.abort()
  }, [slug, lang, attempt])

  useEffect(() => {
    if (!courseName) return
    const previous = document.title
    document.title = `${courseName} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [courseName])

  return (
    <PageShell activeNavId="life" back={{ to: courseListPath(listSearch), label: t('nav.life') }}>
      <main className="home-body">
        <CourseDetailView result={result} onRetry={() => setAttempt((n) => n + 1)} />
      </main>
    </PageShell>
  )
}
