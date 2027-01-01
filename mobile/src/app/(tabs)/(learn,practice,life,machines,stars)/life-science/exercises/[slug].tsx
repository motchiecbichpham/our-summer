import { useLocalSearchParams } from 'expo-router'

import { fetchExercise } from '../../../../../api/lifeScience'
import { useLoad } from '../../../../../components/data/useLoad'
import { CoverHero, DetailPage } from '../../../../../components/layout'
import { ExerciseDetailView } from '../../../../../components/lifeScience/ExerciseDetailView'
import { useI18n } from '../../../../../i18n/useI18n'
import { LIFE_EXERCISES_PATH } from '../../../../../navigation/paths'

// A Life Science exercise (docs/specs/life-science-exercises.md). Back is the previous screen.

const HERO_HEIGHT = 283
const TEXTS = { loading: 'exercise.detailLoading', notFound: 'exercise.notFound', error: 'exercise.detailError' } as const

export default function LifeExerciseScreen() {
  const { lang } = useI18n()
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { load, reload } = useLoad(`${slug}:${lang}`, (signal) => fetchExercise(slug, lang, signal))
  return (
    <DetailPage
      load={load}
      reload={reload}
      texts={TEXTS}
      scene="toyBox"
      heroHeight={HERO_HEIGHT}
      backFallback={LIFE_EXERCISES_PATH}
      hero={(exercise) => <CoverHero url={exercise.coverImage.url} alt={exercise.coverImage.alt} />}
    >
      {(exercise) => <ExerciseDetailView exercise={exercise} />}
    </DetailPage>
  )
}
