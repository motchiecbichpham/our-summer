import { useLocalSearchParams } from 'expo-router'

import { fetchCourse } from '../../../../api/lifeScience'
import { useLoad } from '../../../../components/data/useLoad'
import { CoverHero, DetailPage } from '../../../../components/layout'
import { CourseDetailView } from '../../../../components/lifeScience/CourseDetailView'
import { useI18n } from '../../../../i18n/useI18n'
import { LIFE_SCIENCE_PATH } from '../../../../navigation/paths'

// A Life Science course (docs/specs/life-science-course-detail.md): header and lesson titles. Back is the previous screen.

const HERO_HEIGHT = 283
const TEXTS = { loading: 'life.courseLoading', notFound: 'life.notFound', error: 'life.courseErrorBody' } as const

export default function LifeScienceCourseScreen() {
  const { lang } = useI18n()
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { load, reload } = useLoad(`${slug}:${lang}`, (signal) => fetchCourse(slug, lang, signal))
  return (
    <DetailPage
      load={load}
      reload={reload}
      texts={TEXTS}
      scene="toyBox"
      heroHeight={HERO_HEIGHT}
      backFallback={LIFE_SCIENCE_PATH}
      hero={(course) => <CoverHero url={course.coverImage.url} alt={course.coverImage.alt} />}
    >
      {(course) => <CourseDetailView course={course} />}
    </DetailPage>
  )
}
