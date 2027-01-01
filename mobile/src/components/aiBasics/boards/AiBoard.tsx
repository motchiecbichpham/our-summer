import {
  type AiActivity,
  type AiNextWordState,
  type AiSequenceState,
  type AiSortState,
  type AiStoryState,
  type AiTrainState,
} from '../../../shared'
import { type BoardProps } from './boardProps'
import { NextWordBoard } from './NextWordBoard'
import { SequenceBoard } from './SequenceBoard'
import { SortBoard } from './SortBoard'
import { StoryBoard } from './StoryBoard'
import { TrainBoard } from './TrainBoard'

/** The work area of an AI lesson, by mode (docs/specs/ai-basics.md, 4). Each board reports done by the shared rules. */
export function AiBoard({ activity, state, onChange, readOnly }: BoardProps<AiActivity>) {
  switch (activity.mode) {
    case 'sort':
      return <SortBoard activity={activity} state={state as AiSortState} onChange={onChange} readOnly={readOnly} />
    case 'train':
      return <TrainBoard activity={activity} state={state as AiTrainState} onChange={onChange} readOnly={readOnly} />
    case 'sequence':
      return <SequenceBoard activity={activity} state={state as AiSequenceState} onChange={onChange} readOnly={readOnly} />
    case 'story':
      return <StoryBoard activity={activity} state={state as AiStoryState} onChange={onChange} readOnly={readOnly} />
    case 'next-word':
      return <NextWordBoard activity={activity} state={state as AiNextWordState} onChange={onChange} readOnly={readOnly} />
  }
}
