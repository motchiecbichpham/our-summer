import { Pressable, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { aiBoard, aiRules, type AiScene, type AiStoryActivity } from '../../../shared'
import { Card } from '../../ui'
import { type BoardProps, useReport } from './boardProps'
import { board } from './boardStyles'

/** Story: one scene at a time; a choice shows where it leads, and a good one opens the next scene. */
export function StoryBoard({ activity, state, onChange, readOnly }: BoardProps<AiStoryActivity>) {
  const { t } = useI18n()
  const report = useReport(activity, onChange)
  const done = aiRules.scenesDone(state, activity)
  return (
    <View style={board.area}>
      {activity.scenes.slice(0, done + 1).map((scene, i) => (
        <Card key={scene.id} testID={`scene-${scene.id}`} title={t('ai.story.scene', { n: i + 1, total: activity.scenes.length })}>
          <Text style={board.strong}>{scene.text}</Text>
          <Choices
            scene={scene}
            picked={state.picks.filter((p) => p.scene === scene.id).map((p) => p.choice)}
            disabled={readOnly || i < done}
            onPick={(choice) => report(aiBoard.pickChoice(state, scene.id, choice))}
          />
        </Card>
      ))}
    </View>
  )
}

type ChoicesProps = { scene: AiScene; picked: string[]; disabled: boolean; onPick: (choice: string) => void }

function Choices({ scene, picked, disabled, onPick }: ChoicesProps) {
  const { t } = useI18n()
  return (
    <View accessibilityLabel={t('ai.story.choices')} style={board.section}>
      {scene.choices.map((choice) => {
        const tried = picked.includes(choice.id)
        const off = disabled || tried
        const label = tried ? `${choice.text}, ${t(choice.good ? 'ai.right' : 'ai.wrong')}` : choice.text
        return (
          <View key={choice.id} style={board.section}>
            <Pressable
              role="button"
              accessibilityLabel={label}
              accessibilityState={{ disabled: off }}
              disabled={off}
              onPress={() => onPick(choice.id)}
              style={[board.tile, tried ? (choice.good ? board.right : board.wrong) : null, disabled && !tried ? board.disabled : null]}
            >
              <Text style={board.label}>{tried ? `${choice.good ? '✓' : '✕'} ${choice.text}` : choice.text}</Text>
            </Pressable>
            {tried ? <Text style={board.text}>{choice.result}</Text> : null}
          </View>
        )
      })}
    </View>
  )
}
