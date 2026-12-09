import { Link, useRouter, type Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { aiCtaKey, aiLessonPath, aiModes, aiPlayPath, type AiLessonDetail } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { AnswerText } from '../lab/AnswerText'
import { Callout } from '../lab/Callout'
import { Button } from '../ui'
import { AiLessonLearning } from './AiLessonLearning'

/** An AI lesson (docs/specs/ai-basics.md, 4): the puzzle, the way into the activity, the guess and the big idea. */
export function AiLessonView({ lesson }: { lesson: AiLessonDetail }) {
  const { t, lang } = useI18n()
  const router = useRouter()
  const mode = aiModes[lesson.mode]
  const finished = lesson.status === 'finished'
  // A finished lesson starts over, as the web does (`?again=1`).
  const start = () => router.push(`${aiPlayPath(lesson.slug)}${finished ? '?again=1' : ''}` as Href)
  const next = lesson.next ? `${t('ai.lesson.next', { title: lesson.next.title })} →` : null

  return (
    <View style={styles.main}>
      <Text style={styles.meta}>
        {t('ai.lesson.of', { n: lesson.number, total: lesson.total })} · {t(mode.labelKey)} · {t('cases.minutes', { n: lesson.minutes })}
      </Text>
      <Text role="heading" style={styles.title}>
        {lesson.title}
      </Text>
      <Text style={styles.summary}>{lesson.summary}</Text>
      <Callout tone="insight" title={t('ai.lesson.hook')}>
        <AnswerText text={lesson.hook} />
      </Callout>
      {lesson.hasActivity ? (
        <Button label={t(aiCtaKey(lesson.status))} variant={finished ? 'ghost' : 'pop'} onPress={start} />
      ) : (
        <Text style={styles.soon}>{t('caseStudy.comingSoon')}</Text>
      )}
      <AiLessonLearning key={`${lesson.slug}:${lang}`} lesson={lesson} />
      {lesson.next && next ? (
        <Link href={aiLessonPath(lesson.next.slug) as Href} role="link" accessibilityLabel={next} style={styles.next}>
          {next}
        </Link>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  main: { gap: tokens.space[4] },
  meta: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.muted },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
  summary: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  soon: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.muted },
  next: { minHeight: MIN_TOUCH_TARGET, paddingVertical: tokens.space[3], fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
})
