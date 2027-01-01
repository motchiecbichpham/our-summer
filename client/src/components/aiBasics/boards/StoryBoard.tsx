import { type AiScene, type AiStoryActivity, type AiStoryState } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { pickChoice } from '../aiBoard'
import { scenesDone } from '../aiRules'

type StoryBoardProps = {
  activity: AiStoryActivity
  state: AiStoryState
  onChange: (next: AiStoryState) => void
  readOnly: boolean
}

/** Story: one scene at a time; a choice shows where it leads, and a good one opens the next scene. */
export function StoryBoard({ activity, state, onChange, readOnly }: StoryBoardProps) {
  const { t } = useI18n()
  const done = scenesDone(state, activity)
  const open = activity.scenes.slice(0, done + 1)
  return (
    <ol className="ai-story">
      {open.map((scene, i) => (
        <li key={scene.id} className="ai-scene">
          <p className="ai-scene__number">{t('ai.story.scene', { n: i + 1, total: activity.scenes.length })}</p>
          <p className="ai-scene__text">{scene.text}</p>
          <Choices
            scene={scene}
            picked={state.picks.filter((p) => p.scene === scene.id).map((p) => p.choice)}
            disabled={readOnly || i < done}
            onPick={(choice) => onChange(pickChoice(state, scene.id, choice))}
          />
        </li>
      ))}
    </ol>
  )
}

type ChoicesProps = { scene: AiScene; picked: string[]; disabled: boolean; onPick: (choice: string) => void }

function Choices({ scene, picked, disabled, onPick }: ChoicesProps) {
  const { t } = useI18n()
  return (
    <ul className="ai-scene__choices" aria-label={t('ai.story.choices')}>
      {scene.choices.map((choice) => {
        const tried = picked.includes(choice.id)
        const mark = choice.good ? 'is-right' : 'is-wrong'
        return (
          <li key={choice.id}>
            <button type="button" className={`ai-choice ${tried ? mark : ''}`.trim()} disabled={disabled || tried} onClick={() => onPick(choice.id)}>
              {tried && (
                <span className="ai-choice__mark">
                  <span aria-hidden="true">{choice.good ? '✓' : '✕'}</span>
                  <span className="visually-hidden">{choice.good ? t('ai.right') : t('ai.wrong')}</span>
                </span>
              )}
              <span>{choice.text}</span>
            </button>
            {tried && <p className="ai-choice__result">{choice.result}</p>}
          </li>
        )
      })}
    </ul>
  )
}
