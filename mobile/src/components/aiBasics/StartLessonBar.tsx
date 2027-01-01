import { useRouter, type Href } from 'expo-router'

import { useI18n } from '../../i18n/useI18n'
import { aiCtaKey, aiPlayPath, type AiLessonDetail } from '../../shared'
import { StartBar } from '../layout'
import { Button } from '../ui'

/** The way into the lesson's activity: start, continue or try again. */
export function StartLessonBar({ lesson }: { lesson: AiLessonDetail }) {
  const { t } = useI18n()
  const router = useRouter()
  // A finished lesson starts over, as the web does (`?again=1`).
  const again = lesson.status === 'finished' ? '?again=1' : ''
  return (
    <StartBar>
      <Button label={t(aiCtaKey(lesson.status))} onPress={() => router.push(`${aiPlayPath(lesson.slug)}${again}` as Href)} />
    </StartBar>
  )
}
