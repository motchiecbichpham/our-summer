import { useLocalSearchParams } from 'expo-router'
import { StyleSheet, View } from 'react-native'

import { fetchAiLesson } from '../../../../../api/aiBasics'
import { AiLessonView } from '../../../../../components/aiBasics/AiLessonView'
import { StartLessonBar } from '../../../../../components/aiBasics/StartLessonBar'
import { PinPicture } from '../../../../../components/brand/PinPicture'
import { useFocusedLoad } from '../../../../../components/data/useLoad'
import { DetailPage } from '../../../../../components/layout'
import { useI18n } from '../../../../../i18n/useI18n'
import { AI_BASICS_PATH } from '../../../../../shared'

// An AI lesson (docs/specs/ai-basics.md, 4). Back goes to the list; the start button opens /ai-basics/:slug/play.

const HERO_HEIGHT = 253
const PIN_WIDTH = 110
const TEXTS = { loading: 'ai.lesson.loading', notFound: 'ai.lesson.notFound', error: 'ai.lesson.error' } as const

export default function AiLessonScreen() {
  const { lang } = useI18n()
  const { slug } = useLocalSearchParams<{ slug: string }>()
  // Back from the activity, the status, guess and recall may have changed: it refreshes, keeping the page meanwhile.
  const { load, reload } = useFocusedLoad(`${slug}:${lang}`, (signal) => fetchAiLesson(slug, lang, signal))
  return (
    <DetailPage
      load={load}
      reload={reload}
      texts={TEXTS}
      scene="aiLesson"
      heroHeight={HERO_HEIGHT}
      backFallback={AI_BASICS_PATH}
      hero={() => (
        <View style={styles.hero}>
          <PinPicture width={PIN_WIDTH} />
        </View>
      )}
      footer={(lesson) => (lesson.hasActivity ? <StartLessonBar lesson={lesson} /> : null)}
    >
      {(lesson) => <AiLessonView lesson={lesson} />}
    </DetailPage>
  )
}

const styles = StyleSheet.create({ hero: { flexGrow: 1, alignItems: 'center', justifyContent: 'flex-end' } })
