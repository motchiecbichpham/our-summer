import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { emptyAnswers, isAnswered, isRight, pickOption, picksSeveral, type ExerciseQuestion, type QuizAnswer, type QuizMark } from '../../shared'
import { text } from '../../theme/text'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { AnswerReveal } from '../lab/AnswerReveal'
import { Section } from '../layout'
import { Button, TextField } from '../ui'

const MAX_ANSWER_LENGTH = 80

/** An exercise's questions, to pick or to type, checked on the screen; the written answer opens once all are right. */
export function ExerciseQuiz({ questions, answer }: { questions: ExerciseQuestion[]; answer: string }) {
  const { t, lang } = useI18n()
  const [answers, setAnswers] = useState<QuizAnswer[]>(() => emptyAnswers(questions))
  const [marks, setMarks] = useState<QuizMark[]>(() => questions.map(() => null))
  const right = marks.filter((mark) => mark === true).length
  const checked = marks.length > 0 && marks.every((mark) => mark !== null)
  const allRight = checked && right === questions.length
  const ready = answers.every(isAnswered)

  const change = (index: number, next: QuizAnswer) => {
    setAnswers(answers.map((old, i) => (i === index ? next : old)))
    setMarks(marks.map((old, i) => (i === index ? null : old)))
  }
  const check = () => setMarks(questions.map((question, i) => isRight(question, answers[i] as QuizAnswer, lang)))

  return (
    <>
      <Section title={t('exercise.yourAnswer')}>
        <View style={styles.list}>
          {questions.map((question, i) => (
            <Question key={i} question={question} answer={answers[i] as QuizAnswer} mark={marks[i] ?? null} onChange={(next) => change(i, next)} />
          ))}
          <Button label={t('exercise.check')} onPress={check} disabled={!ready} />
          <Text accessibilityLiveRegion="polite" style={styles.score}>
            {checked ? t(allRight ? 'exercise.allRight' : 'exercise.score', { right, total: questions.length }) : ready ? '' : t('exercise.answerAll')}
          </Text>
        </View>
      </Section>
      {/* The key opens the answer when the last question turns right. */}
      <AnswerReveal key={String(allRight)} phenomenon={answer} startOpen={allRight} titleKey="exercise.answer" guessKey="exercise.tryFirst" />
    </>
  )
}

type QuestionProps = { question: ExerciseQuestion; answer: QuizAnswer; mark: QuizMark; onChange: (next: QuizAnswer) => void }

function Question({ question, answer, mark, onChange }: QuestionProps) {
  const { t } = useI18n()
  const several = picksSeveral(question)
  const picked = typeof answer === 'string' ? [] : answer
  const pickedStyle = mark === null ? styles.picked : mark ? styles.right : styles.wrong
  return (
    <View style={styles.question}>
      <Text style={text.cardTitle}>{question.prompt}</Text>
      {question.type === 'text' ? (
        <TextField
          label={question.prompt}
          showLabel={false}
          value={typeof answer === 'string' ? answer : ''}
          onChangeText={onChange}
          placeholder={t('exercise.typeHere')}
          maxLength={MAX_ANSWER_LENGTH}
          autoComplete="off"
          returnKeyType="done"
        />
      ) : (
        <View role={several ? 'group' : 'radiogroup'} accessibilityLabel={question.prompt} style={styles.options}>
          {several ? <Text style={text.small}>{t('exercise.chooseAll')}</Text> : null}
          {question.options.map((option, i) => {
            const on = picked.includes(i)
            return (
              <Pressable
                key={option}
                role={several ? 'checkbox' : 'radio'}
                accessibilityLabel={option}
                accessibilityState={{ checked: on }}
                onPress={() => onChange(pickOption(question, answer, i))}
                style={[styles.option, on ? pickedStyle : null]}
              >
                <Text style={styles.optionText}>{option}</Text>
              </Pressable>
            )
          })}
        </View>
      )}
      {mark === null ? null : (
        <Text style={[styles.mark, { color: tokens.color[mark ? 'green-ink' : 'coral-ink'] }]}>
          {t(mark ? 'exercise.right' : 'exercise.wrong')}
        </Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  list: { gap: tokens.space[5] },
  question: { gap: tokens.space[2] },
  options: { gap: tokens.space[2] },
  option: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: tokens.space[4],
    paddingVertical: tokens.space[2],
    borderRadius: tokens.radius.input,
    borderWidth: 2,
    borderColor: tokens.color.line,
    backgroundColor: tokens.color.surface,
  },
  picked: { borderColor: tokens.color.purple, backgroundColor: tokens.color['purple-soft'] },
  right: { borderColor: tokens.color['green-ink'], backgroundColor: tokens.color['green-soft'] },
  wrong: { borderColor: tokens.color['coral-ink'], backgroundColor: tokens.color['coral-soft'] },
  optionText: { ...text.smallStrong, color: tokens.color.ink },
  mark: text.smallStrong,
  score: { ...text.smallStrong, color: tokens.color.ink },
})
