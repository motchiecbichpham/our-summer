import {
  type AiActivity,
  type AiNextWordState,
  type AiSequenceState,
  type AiSortState,
  type AiState,
  type AiStoryState,
  type AiTrainState,
} from '../../../api/types'
import { NextWordBoard } from './NextWordBoard'
import { SequenceBoard } from './SequenceBoard'
import { SortBoard } from './SortBoard'
import { StoryBoard } from './StoryBoard'
import { TrainBoard } from './TrainBoard'

type AiBoardProps = {
  activity: AiActivity
  state: AiState
  onChange: (next: AiState) => void
  /** A What if's run, or a finished attempt: shown, not played. */
  readOnly?: boolean
}

/** The work area of an AI lesson, by mode (docs/specs/ai-basics.md, 4). */
export function AiBoard({ activity, state, onChange, readOnly = false }: AiBoardProps) {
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
