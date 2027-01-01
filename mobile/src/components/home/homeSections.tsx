import { type ReactElement } from 'react'
import { type ImageSourcePropType } from 'react-native'

import { fetchAiLessons } from '../../api/aiBasics'
import { fetchExperiments } from '../../api/experiments'
import { fetchCourses } from '../../api/lifeScience'
import { CHEMISTRY_LAB_PATH, LIFE_SCIENCE_PATH } from '../../navigation/paths'
import { AI_BASICS_PATH, defaultAiLevel, lessonsAt, type AgeGroup, type ContentLang, type MessageKey } from '../../shared'
import { type ColorName } from '../../theme/tokens'
import { AiLessonTile } from '../aiBasics/AiLessonTile'
import { ExperimentCard } from '../lab/ExperimentCard'
import { CourseCard } from '../lifeScience/CourseCard'

/** One item a section can offer, as the card its own list shows. */
export type Offer = { slug: string; card: ReactElement }

export type HomeSection = {
  nameKey: MessageKey
  /** Where the section's name leads: its list, at the web's path. */
  path: string
  /** What Home picks one of. */
  offers: (lang: ContentLang, signal: AbortSignal, ageGroup: AgeGroup | null) => Promise<Offer[]>
  /** Shown when there is nothing to offer (the list is empty or can't load): the section itself. */
  fallback: { subtitleKey: MessageKey; tint: ColorName; cover: ImageSourcePropType }
}

/** The largest page the server gives (MAX_PAGE_SIZE): Home picks among these. */
const PAGE = { page: 1, pageSize: 48 }

/**
 * Home's sections, in order. To add one, add an entry. Case Studies and the Device Hub are left out while the IoT lab
 * is rebuilt (no case studies are seeded); their screens stay at their paths.
 */
export const HOME_SECTIONS: readonly HomeSection[] = [
  {
    nameKey: 'nav.lab',
    path: CHEMISTRY_LAB_PATH,
    offers: async (lang, signal) => {
      const { items } = await fetchExperiments({ ...PAGE, filters: { q: '', ages: [], difficulties: [], materials: [], lang }, signal })
      return items.map((experiment) => ({ slug: experiment.slug, card: <ExperimentCard experiment={experiment} /> }))
    },
    fallback: { subtitleKey: 'mobile.home.labSub', tint: 'purple-soft', cover: require('../../../assets/images/cover-chemistry-lab.png') },
  },
  {
    nameKey: 'nav.life',
    path: LIFE_SCIENCE_PATH,
    offers: async (lang, signal) => {
      const { items } = await fetchCourses({ ...PAGE, lang, signal })
      return items.map((course) => ({ slug: course.slug, card: <CourseCard course={course} half /> }))
    },
    fallback: { subtitleKey: 'mobile.home.lifeSub', tint: 'green-soft', cover: require('../../../assets/images/cover-life-science.png') },
  },
  {
    nameKey: 'nav.ai',
    path: AI_BASICS_PATH,
    offers: async (lang, signal, ageGroup) => {
      const { data } = await fetchAiLessons(lang, signal)
      return lessonsAt(data, defaultAiLevel(ageGroup)).map((lesson) => ({ slug: lesson.slug, card: <AiLessonTile lesson={lesson} /> }))
    },
    fallback: { subtitleKey: 'mobile.home.aiSub', tint: 'sky', cover: require('../../../assets/images/cover-ai-basics.png') },
  },
]

/** One offer at random: `seed` (0 to 1) says which. Not `skip`, today's mission, unless it is the only one. */
export function pickOffer<T extends { slug: string }>(offers: readonly T[], seed: number, skip?: string): T | undefined {
  const others = offers.filter((offer) => offer.slug !== skip)
  const from = others.length > 0 ? others : offers
  return from[Math.min(from.length - 1, Math.floor(seed * from.length))]
}
