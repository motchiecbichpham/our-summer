import { type FormEvent, useId, useState } from 'react'
import { Link } from 'react-router'
import { type ExerciseQuestion } from '../../api/types'
import { useI18n } from '../../i18n'
import { emptyAnswers, isAnswered, isRight, pickOption, picksSeveral, type QuizAnswer, type QuizMark } from '../../lib/exerciseQuiz'
import { StorySection } from '../caseStudies/detail/StorySection'
import { AnswerReveal } from '../lab/detail/AnswerReveal'
import { Button } from '../ui'

type ExerciseQuizProps = {
  questions: ExerciseQuestion[]
  answer: string
  /** The exercise list, as the student left it. */
  listPath: string
}

/** An exercise's questions, to pick or to type, checked on the page; the written answer opens once all are right. */
export function ExerciseQuiz({ questions, answer, listPath }: ExerciseQuizProps) {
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

  const check = (event: FormEvent) => {
    event.preventDefault()
    if (ready) setMarks(questions.map((question, i) => isRight(question, answers[i] as QuizAnswer, lang)))
  }

  return (
    <>
      <StorySection title={t('exercise.yourAnswer')}>
        <form className="exercise-quiz" onSubmit={check}>
          {questions.map((question, i) => (
            <Question key={i} question={question} answer={answers[i] as QuizAnswer} mark={marks[i] ?? null} onChange={(next) => change(i, next)} />
          ))}
          <div className="exercise-quiz__foot">
            <Button variant="pop" type="submit" disabled={!ready}>
              {t('exercise.check')}
            </Button>
            <p className="exercise-quiz__score" role="status">
              {checked ? t(allRight ? 'exercise.allRight' : 'exercise.score', { right, total: questions.length }) : !ready && t('exercise.answerAll')}
            </p>
          </div>
        </form>
      </StorySection>
      {/* The key opens the answer when the last question turns right. */}
      <AnswerReveal key={String(allRight)} phenomenon={answer} startOpen={allRight} titleKey="exercise.answer" guessKey="exercise.tryFirst" />
      {allRight && (
        <Link className="btn btn--pop exercise-quiz__done" to={listPath}>
          {t('exercise.backToList')}
        </Link>
      )}
    </>
  )
}

type QuestionProps = { question: ExerciseQuestion; answer: QuizAnswer; mark: QuizMark; onChange: (next: QuizAnswer) => void }

function Question({ question, answer, mark, onChange }: QuestionProps) {
  const { t } = useI18n()
  const id = useId()
  const several = picksSeveral(question)
  const markClass = mark === null ? '' : mark ? ' is-right' : ' is-wrong'
  const result = mark !== null && (
    <p id={`${id}-mark`} className={`exercise-quiz__mark${markClass}`}>
      {mark ? '✓' : '✗'} {t(mark ? 'exercise.right' : 'exercise.wrong')}
    </p>
  )

  if (question.type === 'text') {
    return (
      <div className="choices">
        <label className="exercise-quiz__label" htmlFor={id}>
          {question.prompt}
        </label>
        <input
          id={id}
          type="text"
          className={`exercise-quiz__input${markClass}`}
          value={typeof answer === 'string' ? answer : ''}
          placeholder={t('exercise.typeHere')}
          maxLength={80}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={mark === false}
          aria-describedby={mark === null ? undefined : `${id}-mark`}
          onChange={(event) => onChange(event.target.value)}
        />
        {result}
      </div>
    )
  }

  const picked = typeof answer === 'string' ? [] : answer
  return (
    <fieldset className="choices" aria-describedby={mark === null ? undefined : `${id}-mark`}>
      <legend className="choices__legend">{question.prompt}</legend>
      {several && <p className="exercise-quiz__hint">{t('exercise.chooseAll')}</p>}
      <div className="exercise-quiz__options">
        {question.options.map((option, i) => {
          const on = picked.includes(i)
          return (
            <label key={option} className={`choices__option${on ? ` is-picked${markClass}` : ''}`}>
              <input type={several ? 'checkbox' : 'radio'} name={id} checked={on} onChange={() => onChange(pickOption(question, answer, i))} />
              <span className="choices__text">{option}</span>
            </label>
          )
        })}
      </div>
      {result}
    </fieldset>
  )
}
